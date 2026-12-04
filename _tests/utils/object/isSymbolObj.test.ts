declare const process: any;
import { isSymbolObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISSYMBOLOBJ TESTS...");
console.log("=========================================");




try {

    assert(isSymbolObj(Object(Symbol("s"))), "Object(Symbol) is SymbolObj");
    assert(!isSymbolObj(Symbol("s")), "primitive symbol is not SymbolObj");
    assert(!isSymbolObj({ [Symbol.toStringTag]: "Symbol" }), "spoofed Symbol is not SymbolObj");
    assert(!isSymbolObj(null), "null is not SymbolObj");


    console.log(`SUCCESS: All isSymbolObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isSymbolObj test failed!`, err);
    process.exit(1);
}
