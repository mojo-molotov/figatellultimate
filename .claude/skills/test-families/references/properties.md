# Writing a property that catches something

A property states a rule for every input, and fast-check looks for the one that breaks it. It is worth writing when the code has a shape to hold on to. When it has none, a table of cases is the right test.

## Choose the strongest

From the weakest to the strongest:

| Property | Says | Here |
| --- | --- | --- |
| Never throws | any input gets an answer | a parser reading a URL or a file anyone can write |
| Invariant | something holds of every result | every page of a listing is full but the last |
| Idempotence | doing it twice changes nothing more | a normalized path, a selection already resolved |
| Round trip | reading what was written gives it back | a state written in the URL then read |
| Oracle | a slow, obvious version agrees | an index against a plain filter |

"Never throws" alone rarely deserves a test: look for what else is true of the answer.

## Two ways to check nothing

- **It repeats the code**: the assertion computes the result the same way, and shares its faults. Assert something about the result, or compare with a version written differently.
- **It runs on nothing**: `fc.pre` or `.filter` rejects nearly every draw. Build valid inputs instead (`fc.integer({ min: 1 })`, `.map`, `.chain` for a value that depends on another), and keep `fc.pre` for a relation between two drawn values.

To know, plant a fault in the code: a property that stays green is worth nothing.

## When no property shows

The rule is often there, buried under reading and writing. Take the calculation out as a pure function, or return a value instead of changing one, and it appears. Do it when the code is clearer for it, never for "never throws".

## When it fails

Read the smallest counterexample, then what the code promises: the format's specification, the type, the JSDoc, in that order.

- The promise covers this input: the code is wrong. Fix it, and the counterexample joins the property's `examples`.
- The promise excludes it: the generator is too wide. Narrow it.
- Nothing decides: it is a question for the user, with the input in front of them. Never narrow the generator to make it go away.

Inputs that come back: an empty text, a lone surrogate (`'\ud800'`), `__proto__` as a key, `-0`, a date out of range, two names that differ by an accent's encoding.
