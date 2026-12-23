/** Tests category rule matching and automatic transaction categorisation. */
import assert from "node:assert/strict";
import test from "node:test";
import { automaticCategoryRules, detectCategory, normalizeMerchant, readCategoryRules, saveCategoryRules, upsertCategoryRule } from "../features/categories/utils/category-rules.ts";

const categories = [
  {categoryId: 1, name:"Groceries"}, {categoryId:2,name:"Rent"},
  {categoryId:3,name:"Dining"}, {categoryId:4,name:"Transport"},
];
const rules = [{id:"a",phrase:"Pak N Save",categoryId:1},{id:"b",phrase:"Blackstone",categoryId:2}];

test("merchant rules override AI and account for spelling and punctuation", () => {
  assert.equal(normalizeMerchant("PAK'N SAVE"),"pak n save");
  assert.deepEqual(detectCategory("CARD PAK'N SAVE AUCKLAND", "Dining",categories,rules),{categoryId:1,name:"Groceries",source:"rule"});
  assert.equal(detectCategory("BLACKSTONE 24 DEC", "Groceries",categories,rules).categoryId,2);
  const specific = [...rules,{id:"c",phrase:"Blackstone Cafe",categoryId:3}];
  assert.equal(detectCategory("Blackstone Cafe",null,categories,specific).categoryId,3);
  assert.equal(detectCategory("Blackstonehill",null,categories,rules).categoryId,null);
});

test("unmatched rules fall back to AI then keywords and deleted categories are ignored", () => {
  assert.equal(detectCategory("Some store","Dining",categories,rules).source,"ai");
  assert.equal(detectCategory("Uber Eats",null,categories,[]).categoryId,3);
  assert.equal(detectCategory("Woolworths",null,categories,[]).categoryId,1);
  assert.equal(detectCategory("Unknown retailer",null,categories,rules).source,"none");
  assert.equal(detectCategory("Blackstone","Dining",categories.filter(c=>c.categoryId!==2),rules).categoryId,3);
});

test("rule CRUD validates duplicates and isolates browser storage by user", () => {
  const storage = new Map();
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
    getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)
  }});
  saveCategoryRules(5,rules);
  assert.deepEqual(readCategoryRules(5),rules);
  assert.deepEqual(readCategoryRules(6),[]);
  assert.throws(()=>upsertCategoryRule(rules,{id:"new",phrase:"PAK'N SAVE",categoryId:2}),/already exists/);
  const edited = upsertCategoryRule(rules,{id:"b",phrase:"Blackstone",categoryId:3});
  assert.equal(edited.find(r=>r.id==="b").categoryId,3);
  saveCategoryRules(5,edited.filter(r=>r.id!=="a"));
  assert.equal(readCategoryRules(5).length,1);
});

test("editing the phrase and assigned category replaces the existing rule and affects future matches", () => {
  const edited = upsertCategoryRule(rules, {id:"b",phrase:"Blackstone Property",categoryId:3});
  assert.equal(edited.length,rules.length);
  assert.equal(edited[1].id,"b");
  assert.equal(detectCategory("Blackstone Property", "Rent",categories,edited).categoryId,3);
  assert.equal(detectCategory("Blackstone",null,categories,edited).source,"none");
});

test("built-in suggestions can be overridden and restored by removing the custom rule", () => {
  const defaultRule = automaticCategoryRules(categories).find(row => row.phrase === "woolworths");
  assert.equal(defaultRule.categoryId,1);
  const override = upsertCategoryRule([], {...defaultRule,id:"override",categoryId:3});
  assert.equal(detectCategory("Woolworths Auckland", "Groceries",categories,override).categoryId,3);
  assert.equal(detectCategory("Woolworths Auckland",null,categories,[]).categoryId,1);
});
