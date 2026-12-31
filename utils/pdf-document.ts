/** Small, dependency-free A4 PDF renderer for local, private financial reports. */
type Column = { label: string; width: number; align?: "right" };
type Font = "F1" | "F2";
const W = 595.28, H = 841.89, M = 36, BODY = W - 2*M, BOTTOM = H - 48;
const INK = "0.09 0.09 0.09", MUTED = "0.34 0.34 0.34", LINE = "0.83 0.83 0.83", PAPER = "1 1 1";
const fmt = (v:number) => Number(v.toFixed(2)).toString();
const cp1252: Record<string,number> = Object.fromEntries([0x20ac,0,0x201a,0x0192,0x201e,0x2026,0x2020,0x2021,0x02c6,0x2030,0x0160,0x2039,0x0152,0,0x017d,0,0,0x2018,0x2019,0x201c,0x201d,0x2022,0x2013,0x2014,0x02dc,0x2122,0x0161,0x203a,0x0153,0,0x017e,0x0178].flatMap((code,i)=>code?[[String.fromCodePoint(code),128+i]]:[]));

/** Standard PDF fonts support Latin text; preserve other characters visibly as code points. */
function printable(value: string) {
  return [...value.replace(/[\r\n\t]+/g," ").normalize("NFC")].map(char => {
    const code = char.codePointAt(0)!;
    return (code>=32&&code<=126)||(code>=160&&code<=255)||cp1252[char] ? char : "[U+"+code.toString(16).toUpperCase()+"]";
  }).join("");
}
function pdfString(value:string) {
  return [...printable(value)].map(char => {
    const code=cp1252[char]??char.charCodeAt(0);
    if(char==="("||char===")"||char==="\\") return "\\"+char;
    return code>126 ? "\\"+code.toString(8).padStart(3,"0") : char;
  }).join("");
}

/** Standard Helvetica ASCII glyph advances for predictable wrapping and numeric alignment. */
const normalWidths = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const boldWidths = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
function width(value:string,size:number,font:Font="F1") {
  const metrics=font==="F2"?boldWidths:normalWidths;
  return [...value].reduce((sum,char)=>{
    const code=char.codePointAt(0)!;
    if(code>=32&&code<=126)return sum+metrics[code-32];
    if(cp1252[char])return sum+1000;
    const base=char.normalize("NFD")[0].charCodeAt(0);
    return sum+(metrics[base-32]??1000);
  },0)*size/1000;
}
function wrap(value:string,max:number,size:number,font:Font="F1") {
  const input=printable(value).trim(), lines:string[]=[];
  if(!input)return [""];
  let line="";
  for(const word of input.split(/\s+/)){
    const next=line?line+" "+word:word;
    if(width(next,size,font)<=max){line=next;continue;}
    if(line){lines.push(line);line="";}
    for(const char of word){
      if(line&&width(line+char,size,font)>max){lines.push(line);line="";}
      line+=char;
    }
  }
  if(line)lines.push(line);
  return lines;
}

export class PdfDocument {
  private pages:string[][]=[];
  private commands:string[]=[];
  private y=0;
  private readonly title:string;
  private readonly period:string;
  private readonly subtitle:string;
  constructor(title:string,period:string,subtitle:string) {
    this.title=title;
    this.period=period;
    this.subtitle=subtitle;
    this.newPage();
  }
  private text(value:string,x:number,y:number,size=10,font:Font="F1",color=INK) {
    this.commands.push(`${color} rg BT /${font} ${fmt(size)} Tf ${fmt(x)} ${fmt(H-y)} Td (${pdfString(value)}) Tj ET`);
  }
  private rect(x:number,y:number,w:number,h:number,color:string) {
    this.commands.push(`${color} rg ${fmt(x)} ${fmt(H-y-h)} ${fmt(w)} ${fmt(h)} re f`);
  }
  private line(y:number,color=LINE) {
    this.commands.push(`${color} RG 0.6 w ${M} ${fmt(H-y)} m ${fmt(W-M)} ${fmt(H-y)} l S`);
  }
  private newPage() {
    this.commands=[];
    this.pages.push(this.commands);
    this.rect(0,0,W,94,INK);
    this.text("FinSight AI",M,25,12,"F2",PAPER);
    this.text(this.title,M,51,21,"F2",PAPER);
    this.text(this.period,M,72,10,"F1",PAPER);
    this.y=113;
    this.paragraph(this.subtitle,MUTED,9);
    this.y+=5;
  }
  private room(height:number) {
    if(this.y+height>BOTTOM)this.newPage();
  }
  heading(title:string) {
    const lines=wrap(title,BODY,13,"F2");
    this.room(lines.length*16+60);
    this.y+=5;
    for(const line of lines){this.text(line,M,this.y+13,13,"F2");this.y+=16;}
    this.y+=8;
  }
  paragraph(value:string,color=MUTED,size=9) {
    const lines=wrap(value,BODY,size);
    for(const line of lines){
      this.room(size+5);
      this.text(line,M,this.y+size,size,"F1",color);this.y+=size+5;
    }
    this.y+=6;
  }
  table(columns:Column[],rows:string[][],empty="No records in this period.") {
    if(!rows.length){this.paragraph(empty);return;}
    const total=columns.reduce((sum,col)=>sum+col.width,0);
    const widths=columns.map(col=>col.width/total*BODY);
    const fs=9, step=12, pad=5;
    const headers=columns.map((col,i)=>wrap(col.label,widths[i]-2*pad,fs,"F2"));
    const headerHeight=Math.max(...headers.map(value=>value.length))*step+2*pad;
    const header=()=>{
      this.rect(M,this.y,BODY,headerHeight,INK);
      let x=M;
      headers.forEach((lines,i)=>{
        lines.forEach((line,j)=>this.text(line,columns[i].align==="right"?x+widths[i]-pad-width(line,fs,"F2"):x+pad,this.y+pad+fs+j*step,fs,"F2",PAPER));
        x+=widths[i];
      });
      this.y+=headerHeight;
    };
    this.room(headerHeight+step+2*pad);header();
    rows.forEach((row,index)=>{
      const cells=columns.map((_,i)=>wrap(row[i]??"",widths[i]-2*pad,fs));
      const count=Math.max(...cells.map(cell=>cell.length));
      // Keep ordinary rows intact when the next page can accommodate them.
      const rowHeight=count*step+2*pad;
      if(this.y+rowHeight>BOTTOM && rowHeight<=BOTTOM-160-headerHeight){this.newPage();header();}
      let offset=0;
      while(offset<count){
        let available=Math.floor((BOTTOM-this.y-2*pad)/step);
        if(available<1){this.newPage();header();available=Math.floor((BOTTOM-this.y-2*pad)/step);}
        const chunk=Math.min(count-offset,available),height=chunk*step+2*pad;
        if(index%2===0)this.rect(M,this.y,BODY,height,"0.96 0.96 0.96");
        let x=M;
        cells.forEach((lines,i)=>{
          lines.slice(offset,offset+chunk).forEach((line,j)=>{
            const tx=columns[i].align==="right"?x+widths[i]-pad-width(line,fs):x+pad;
            this.text(line,tx,this.y+pad+fs+j*step,fs);
          });
          x+=widths[i];
        });
        this.y+=height;this.line(this.y);
        offset+=chunk;
        if(offset<count){this.newPage();header();}
      }
    });
    this.y+=14;
  }

  /** Serialises ASCII PDF syntax and exact byte offsets; no private data leaves the browser. */
  toBlob() {
    const objects=[
      "<< /Type /Catalog /Pages 2 0 R >>",
      `<< /Type /Pages /Count ${this.pages.length} /Kids [${this.pages.map((_,i)=>5+i*2+" 0 R").join(" ")}] >>`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    ];
    this.pages.forEach((page,i)=>{
      const footer=`${LINE} RG 0.6 w ${M} 38 m ${fmt(W-M)} 38 l S\n${MUTED} rg BT /F1 8 Tf ${M} 22 Td (Private financial report) Tj ET\n${MUTED} rg BT /F1 8 Tf ${fmt(W-112)} 22 Td (Page ${i+1} of ${this.pages.length}) Tj ET`;
      const content=page.join("\n")+"\n"+footer+"\n";
      objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6+i*2} 0 R >>`,`<< /Length ${content.length} >>\nstream\n${content}endstream`);
    });
    let pdf="%PDF-1.4\n";
    const offsets:number[]=[];
    objects.forEach((object,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${object}\nendobj\n`;});
    const xref=pdf.length;
    pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`+offsets.map(offset=>String(offset).padStart(10,"0")+" 00000 n \n").join("")+
      `trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return new Blob([pdf],{type:"application/pdf"});
  }
}
