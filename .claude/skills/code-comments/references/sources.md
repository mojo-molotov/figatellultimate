# Sources

Read in December 2026.

## Practice

- *A Philosophy of Software Design*, John Ousterhout, Yaknyam Press, 2018, and his [lecture notes on comments](https://web.stanford.edu/~ouster/cgi-bin/cs190-spring15/lecture.php?topic=comments). Comments describe what is not obvious from the code; interface comments (what a caller needs) are kept apart from implementation comments (how and why); a comment adds precision or intuition, or it is not worth writing; write the comment first, as a design tool.
- [A Philosophy of Software Design vs Clean Code](https://github.com/johnousterhout/aposd-vs-clean-code), John Ousterhout and Robert Martin, 2025. A debate on how much to comment: Martin treats most comments as a failure to express oneself in code, Ousterhout argues that interfaces and non-obvious decisions need them. This skill follows Ousterhout on interfaces and decisions, and Martin on extracting and renaming before commenting.
- [Best practices for writing code comments](https://stackoverflow.blog/2021/12/23/best-practices-for-writing-code-comments), Ellen Spertus, Stack Overflow blog, 2021. Comments should not duplicate the code; a hard-to-write comment signals code to rewrite; explain unidiomatic code so that nobody "simplifies" it; link the source of copied code; update comments with the code.
- [Code tells you how, comments tell you why](https://blog.codinghorror.com/code-tells-you-how-comments-tell-you-why/), Jeff Atwood, Coding Horror, 2006.
- [Google TypeScript style guide: Comments and documentation](https://google.github.io/styleguide/tsguide.html). JSDoc for what users of the code read, `//` for implementation notes; a JSDoc that only restates a parameter's name or type is omitted.

## Smells

- [Comments](https://refactoring.guru/smells/comments), refactoring.guru, after Martin Fowler's *Refactoring*. A comment that explains a block is a sign to extract a method or rename; a comment is right where it explains why, or code that cannot be simpler.
- [Code smell 224: Deodorant comments](https://dev.to/mcsee/code-smell-224-deodorant-comments-3nfk), Maximiliano Contieri, 2023. Comments that apologize for or cover unclear code instead of fixing it.
- [Taxonomy of inline code comment smells](https://link.springer.com/10.1007/s10664-023-10425-5), Eldar Jabrayilzade et al., *Empirical Software Engineering*, 2024. Eleven inline comment smells observed in open-source code and checked with developers, among them obvious, misleading, vague and irrelevant comments, and commented-out code.
- [A large-scale empirical study on code-comment inconsistencies](https://www.inf.usi.ch/faculty/lanza/PUBS/P/Wen2019a.pdf), Fengcai Wen, Csaba Nagy, Gabriele Bavota and Michele Lanza, ICPC 2019. Code changes leave comments behind; outdated comments mislead more than missing ones. The basis of the "against the code" judgment pass.
