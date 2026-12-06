import { isSymbolObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("Running utils/object/isSymbolObj.test.ts...");

/** 1. Object(Symbol) is SymbolObj */
{
    assert(isSymbolObj(Object(Symbol("s"))), "Object(Symbol) is SymbolObj");
    assert(!isSymbolObj(Symbol("s")), "primitive symbol is not SymbolObj");
    assert(!isSymbolObj({ [Symbol.toStringTag]: "Symbol" }), "spoofed Symbol is not SymbolObj");
    assert(!isSymbolObj(null), "null is not SymbolObj");
}
