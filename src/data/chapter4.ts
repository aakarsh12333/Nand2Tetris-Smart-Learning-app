import { StudyChapter } from '../types/study';

export const CHAPTER_4: StudyChapter = {
  id: 4,
  unitLabel: 'Chapter 4 · Unit 4',
  title: 'Machine Language & Assembler Implementation',
  bookMapping: 'Nand2Tetris Book Ch. 4 & Ch. 6 + Unit 4 Machine Language & Assembler Notes (23 pages)',
  hours: 10,
  courseOutcomes: 'CO3 & CO4 · Write Hack assembly programs (I/O, arrays, pointers) & build a Two-Pass Assembler',
  summary:
    'Now we cross from hardware into software! In Chapter 4 you master the programmer\'s view of the Hack ISA (`A`, `D`, `M`), learn how to spot the 8 classic assembly traps, write loops/decisions/arrays/pointers/graphics (`Mult.asm`, `Fill.asm`), understand symbols (`R0..R15`, Labels vs RAM[16]+ variables), build the complete Two-Pass Assembler (`Pass 1` + `Pass 2`), and see how compilers, linkers, loaders, system calls, and ROM security work together.',
  examFocusSummary:
    'High-yield 40/40 targets: Why `M=21` and `A+M` are illegal, 28 legal `comp` mnemonics, `Mult.asm` & division by repeated subtraction, pointer dereferencing (`A=M`) & `A=D+M` array trick, Screen formula `word = 16384 + 32*r + floor(c/16)` & bit 15 `@32767; D=!A` trick, Keyboard key codes, "Find the Error" assembly bugs, Two-Pass Assembler Pass 1 (ROM address—ignoring labels!) vs Pass 2 (`RAM[16]+` variables), and Stack/Buffer Overflow vs Hack ROM protection.',
  missingAlerts: [
    'Syllabus mentions "source-map file generation" and Capstone "basic interrupt/exception handling". Unit 4 Notes mention source map as an assembler best practice without defining a fixed file schema, and standard Hack hardware (Ch. 4–5) has no hardware interrupt vector.',
  ],
  topics: [
    {
      id: 'ch4-hack-isa-instructions',
      chapterId: 4,
      code: '4.1',
      title: 'Hack ISA Programmer\'s Model, A/C Instructions & Illegal Mnemonic Traps',
      estimatedMinutes: 18,
      syllabusTags: ['A, D, M registers', '@0..32767', 'dest=comp;jump', '28 comp values', 'Common syntax traps'],
      sourceRefs: ['N2T_Unit4_Machine_Language_Assembler_Notes.pdf (§1–§3, Find-the-Error)', 'Book Ch. 4'],
      simpleExplanation: {
        hook: 'Why can\'t you just write `M = 21` or `D = A + M` in Hack assembly? What makes an instruction "legal" or "illegal"?',
        paragraphs: [
          'As a programmer, the entire Hack CPU feels like **3 active targets**: **`D`** (16-bit Data register—holds pure numbers), **`A`** (16-bit Address/Constant register), and **`M`** (whichever single word **`RAM[A]`** currently sits at address `A`!).',
          'Hack has ONLY TWO instructions:',
          '1) **A-instruction (`@value`):** `value` must be `0..32767` (15-bit non-negative constant, `0vvvvvvvvvvvvvvv₂`) or a symbol. It sets `A = value` AND automatically makes `M` refer to `RAM[value]`! Want a negative constant like `-5`? Do `@5; D=-A;` (A-instructions NEVER take negatives like `@-5`!).',
          '2) **C-instruction (`dest=comp;jump`):** Computes one of the **28 legal `comp` expressions** on `(D, A)` (when `a=0`) or `(D, M)` (when `a=1`), optionally stores into `dest` (`A, D, M`, or combos like `AM, MD, AD, AMD`), and optionally jumps to `A`!',
          'Look at the ALU wiring from Chapter 3: ALU `x` is ALWAYS `D`, and ALU `y` is EITHER `A` (`a=0`) OR `M` (`a=1`), NEVER BOTH at once! That SINGLE hardware wire (`Mux2` choosing A OR M) explains why `D+A` and `D+M` are legal, while **`A+M` and `M+D` are ILLEGAL** (`D` must come FIRST in subtraction too? No: `D-A` and `A-D` exist, `D+A` exists, `A+D` is NOT in the 28-mnemonic table—always put `D` first in `+`, `&`, `|`, like `D+A`, `D+M`, `D&M`, `D|A`!).'
        ],
        analogyTitle: 'Two Hands Holding One Phonebook',
        analogyBody:
          'Imagine `D` is your notepad (left hand) and `A/M` shares your right hand (`a=0` reads the page number `A`, `a=1` reads the phone number written on page `A` = `M`). You can add your left hand (`D`) to EITHER the page number (`A`) OR the phone number (`M`), never both (`A+M` impossible!), and you must flip to page `@21` BEFORE writing `D=A` into `M` (so `M=21` is illegal—only `0`, `1`, `-1` exist as direct constants in `comp`!).',
        stepByStep: [
          'Only THREE literals are legal in C-instruction `comp`: `0`, `1`, `-1`! Any other constant (e.g., `21`, `100`) MUST go through `@21; D=A; @R0; M=D;`.',
          'Golden Ordering Rule: Always put **`D` first** in `D+1`, `D-1`, `D+A`, `D+M`, `D&A`, `D&M`, `D|A`, `D|M`! And in `dest`, alphabetical-ish order is `M`, `D`, `MD`, `A`, `AM`, `AD`, `AMD`.',
          'Never skip `@addr` before writing to `M`—`M` ALWAYS writes to wherever `A` currently happens to point!',
          'Always end Hack programs with an infinite NOP-slide guard loop `(END) @END 0;JMP` so the PC doesn\'t walk off into leftover ROM instructions!',
        ],
      },
      keyTakeaways: [
        'A-instruction range: `0` to `32,767` (`0x0000..0x7FFF`). Negatives like `-21` must be loaded via `@21` then `D=-A`.',
        '28 legal `comp` mnemonics split into `a=0` (`0,1,-1,D,A,!D,!A,-D,-A,D+1,A+1,D-1,A-1,D+A,D-A,A-D,D&A,D|A`) and `a=1` (swap `A` -> `M` in the 10 `A`-using ones).',
        'ILLEGAL TRAPS: `@-1`, `M=21`, `D=A+M`, `D=M+D` (should be `D+M`), `@100; M=0; JMP` (if `A=100` then `0;JMP` jumps to ROM[100], NOT a label!).',
        'Termination convention: `(END) @END 0;JMP` prevents runaway PC execution.',
      ],
      formulasOrSnippets: [
        {
          label: 'All 28 Legal Hack `comp` Codes & Common Traps (Unit 4 Notes §3)',
          language: 'asm',
          content:
`// --- Legal a=0 (18) ---
// 0, 1, -1, D, A, !D, !A, -D, -A, D+1, A+1, D-1, A-1, D+A, D-A, A-D, D&A, D|A
// --- Legal a=1 (10) ---
//           M,    !M,     -M,      M+1,      M-1,     D+M, D-M, M-D, D&M, D|M

// CLASSIC BUGS TO SPOT ON EXAMS:
// 1. M=21           -> ILLEGAL! Use @21; D=A; @dest; M=D
// 2. D=A+M          -> ILLEGAL! ALU cannot read A and M simultaneously
// 3. D=M+D / A=1+A  -> ILLEGAL! Assembler expects D+M and A+1 order
// 4. @-5            -> ILLEGAL! A-instr must be 0..32767 (use @5; D=-A)
// 5. Missing (END) @END 0;JMP at bottom -> PC falls off end of ROM!`,
        },
      ],
      workedExamples: [
        {
          title: 'Fix 3 Broken Hack Assembly Snippets (Find-the-Error)',
          problem:
            'Fix: (a) `M=10` (put 10 in RAM[5]); (b) `@R0; D=M+D`; (c) `@0; D=M; @END; 0;JMP` when intending to compute `RAM[1] = -7`.',
          steps: [
            '(a) Cannot write `M=10` (`10` is not `0,1,-1`) AND `A` wasn\'t set to `5`: Fix -> `@10; D=A; @5; M=D`.',
            '(b) `M+D` is non-standard mnemonic order; `ALU x` (`D`) must come first -> `@R0; D=D+M`.',
            '(c) Storing `-7` into `RAM[1]`: `@7; D=-A; @1; M=D;` (since `@-7` is invalid!).',
          ],
          finalAnswer: '(a) @10; D=A; @5; M=D | (b) @R0; D=D+M | (c) @7; D=-A; @1; M=D',
        },
      ],
      examTips40: [
        'Expect a 2M/5M "Find the Error in these Hack instructions" question directly modeled on Unit 4 Notes §11 (Bugs 1–8)! Check: (1) `@negative`? (2) literal other than `0,1,-1` in `comp`? (3) `A` and `M` together (`A+M`)? (4) swapped `M+D`? (5) forgot `@addr` before `M`? (6) overwrote `A` before a Jump?',
        'Notice `@R0; M=-1` IS legal (`-1` is one of the 3 built-in ALU literals), whereas `@R0; M=-2` is ILLEGAL!',
      ],
      commonTraps: [
        'Using `A=D; M=0` expecting `M` to write to old `A`? Careful! In single instruction `AM=0`, it writes old `A`; in two lines `@addr1; A=M; M=0`, the second line (`A=M`) updates `A` BEFORE `M=0` runs!',
        'Writing `@LOOP` followed by `@count; M=M-1; 0;JMP` — `@count` clobbered `A`, so `0;JMP` jumps to `count`, NOT `LOOP`!',
      ],
      selfCheck: [
        {
          id: '4-1-q1',
          prompt: 'Which of these Hack instructions are ILLEGAL and why? (i) `D=D+M` (ii) `D=A+M` (iii) `M=5` (iv) `M=-1`',
          answer: '(ii) `D=A+M` is illegal (ALU cannot feed A and M at the same time) and (iii) `M=5` is illegal (only 0, 1, -1 are valid constants in C-instructions). (i) and (iv) are legal.',
          reasoning: 'Hardware Mux2 chooses A OR M for ALU y input; constants >1 require an A-instruction.',
          marks: 2,
        },
        {
          id: '4-1-q2',
          prompt: 'How do you load `-12` into register `D` in valid Hack assembly?',
          options: ['@12` then `D=-A', '@-12` then `D=A', 'D=-12', '@11` then `D=!A'],
          answer: '@12` then `D=-A',
          reasoning: 'Note `@11; D=!A` actually computes `~11 = -12` too in 2\'s complement, while `@12; D=-A` is the cleanest standard idiom (`@-12` and `D=-12` are syntax errors)!',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch4-patterns-loops-mult',
      chapterId: 4,
      code: '4.2',
      title: 'Program Patterns: Arithmetic, Branching (`if-else`), Loops & `Mult.asm`',
      estimatedMinutes: 18,
      syllabusTags: ['If-else pattern', 'Loop pattern', 'Mult.asm', 'Repeated subtraction division WE6'],
      sourceRefs: ['N2T_Unit4_Machine_Language_Assembler_Notes.pdf (§4–§5, WE3–WE6)', 'Book Ch. 4'],
      simpleExplanation: {
        hook: 'Hack assembly has NO `if`, NO `else`, NO `while`, and NO `multiply (*)` instruction! How do you translate real C/Python code into Hack jumps?',
        paragraphs: [
          'Every structured control-flow block in C/Python compiles down to a clean Hack assembly template:',
          '**1. `if (cond) A else B`:** Test the *negated* or matching condition (`D;JEQ`, `D;JGT`, etc.) to jump to `(IF_TRUE)` or skip cleanly to `(ELSE)`, and ALWAYS put an unconditional `@AFTER; 0;JMP` at the end of the true branch so execution doesn\'t "fall through" into the `else` block!',
          '**2. `while (i < n)` / Counter Loop:** Initialize counter (`@i; M=0`), put `(LOOP)` label, subtract `@n; D=D-M; @END_LOOP; D;JGE` (exit if `i >= n`), run loop body, increment `@i; M=M+1`, then unconditionally `@LOOP; 0;JMP`!',
          '**3. `Mult.asm` (Project 4 flagship!) & Integer Division (WE6):** Since Hack ALU only adds/subtracts, compute `R2 = R0 × R1` by initializing `R2 = 0` and adding `R0` to `R2` a total of `R1` times! Compute integer quotient `q = a / b` and remainder `r` (WE6) by subtracting `b` repeatedly while `r >= b`!'
        ],
        analogyTitle: 'Signposts & Guardrails on a Road',
        analogyBody:
          'Conditional jump (`D;JGT`) is a fork signpost; unconditional jump (`0;JMP`) at the end of the `if` road is the guardrail merging traffic safely past the `else` lane onto the common highway `(ENDIF)`!',
        stepByStep: [
          '`if-else` pattern: Compute condition in `D` -> `@TRUE_BRANCH; D;JGT` -> `[false/else code]` -> `@ENDIF; 0;JMP` -> `(TRUE_BRANCH)` -> `[true code]` -> `(ENDIF)`.',
          '`Mult.asm` checklist (handles `R0 = 0` or `R1 = 0` safely!): Set `@R2; M=0;` FIRST, check counter `i` vs `R1` BEFORE adding (pre-test loop so `R1 = 0` gives `0` immediately!), add `R0` to `R2`, `i++`, repeat.',
          'WE4 `|R0|` (Absolute value): Load `D=M` from `@R0`; `@DONE; D;JGE`; else `M=-M`; `(DONE)`.',
          'WE5 `min(R0, R1)`: Compute `D = R0 - R1`; if `D < 0` (`JLT`), `R0` is smaller, else `R1` is smaller.',
        ],
      },
      keyTakeaways: [
        'Forgetting `@ENDIF; 0;JMP` after an `if` body causes "fall-through" into the `else` body (Bug #1 in exams!).',
        'Pre-test loops (`test condition at top before loop body`) handle `0` iterations (`R1 = 0` in `Mult.asm`) cleanly without adding `R0` once by mistake!',
        'Keep non-negative/signed `Mult.asm` edge cases clean: `R2 = 0` initialized at start; never modify `R0` or `R1` if test script inspects them!',
      ],
      formulasOrSnippets: [
        {
          label: 'Mult.asm (R2 = R0 * R1) + Integer Division (WE6) Patterns',
          language: 'asm',
          content:
`// Mult.asm: Compute R2 = R0 * R1 (without altering R0, R1; works for 0!)
    @R2
    M=0          // sum = 0
    @i
    M=0          // i = 0
(LOOP)
    @i
    D=M
    @R1
    D=D-M        // D = i - R1
    @END
    D;JGE        // if i >= R1, break!
    @R0
    D=M
    @R2
    M=D+M        // R2 += R0
    @i
    M=M+1        // i++
    @LOOP
    0;JMP
(END)
    @END
    0;JMP`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace Integer Division by Repeated Subtraction (WE6)',
          problem: 'Write & trace Hack assembly for `q = R0 / R1` (integer quotient) and `r = R0 % R1` (remainder), given `R0 = 17, R1 = 5`. Store `q` in `R2`, `r` in `R3`.',
          steps: [
            'Initialize `R2 (q) = 0` and `R3 (r) = R0 (17)`.',
            'Loop top `(DIV_LOOP)`: compute `D = r - R1` (`@R3; D=M; @R1; D=D-M;`).',
            'If `D < 0` (`@END; D;JLT`), stop! Wait: since `D` ALREADY holds `r - R1`, if `D >= 0`, we can store `R3 = D` directly (`@R3; M=D;`) and `R2 = R2 + 1`!',
            'Trace: `r: 17 -> 12 (q=1) -> 7 (q=2) -> 2 (q=3)`. Next check: `2 - 5 = -3 < 0` -> jump to `END`!',
          ],
          finalAnswer: 'q (R2) = 3, r (R3) = 2 (in 3 subtractions)',
        },
      ],
      examTips40: [
        'In 5M/8M assembly coding questions (`Mult.asm`, `abs`, `max`, `sum 1..N`), ALWAYS preserve input registers (`R0, R1`) unless asked to modify in-place — use a counter variable `@i` instead of decrementing `R1` directly!',
        'Show a quick trace table for `0` and positive values next to your code; it proves your loop termination boundary (`JGE` vs `JGT`) isn\'t off by 1!',
      ],
      commonTraps: [
        'Using `D;JGT` instead of `D;JGE` on `D = i - n` when `i` starts at `0`, running an extra `n+1`th iteration!',
        'Initializing `R2` outside without checking `R1 == 0` in a post-test loop (runs once and outputs `R0` instead of `0`!).',
      ],
      selfCheck: [
        {
          id: '4-2-q1',
          prompt: 'In `Mult.asm` using `i = 0` and condition `D = i - R1`, which jump correctly exits when `R1 = 0`?',
          answer: '`D;JGE` (exits immediately because `0 - 0 = 0 >= 0`, preventing any addition when multiplying by 0).',
          reasoning: 'If you used D;JGT, i=0 with R1=0 would fail to exit and add R0 once!',
          marks: 2,
        },
        {
          id: '4-2-q2',
          prompt: 'What happens if you omit `@ENDIF; 0;JMP` between an `if` block and an `else` block?',
          options: [
            'True branch falls straight through and executes the else block too',
            'Assembler throws a Pass 1 syntax error',
            'CPU resets PC to 0',
            'Else block runs twice',
          ],
          answer: 'True branch falls straight through and executes the else block too',
          reasoning: 'PC naturally increments sequentially unless explicitly redirected by a jump.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch4-symbols-pointers-arrays',
      chapterId: 4,
      code: '4.3',
      title: 'Symbols (`R0..R15`, Labels vs Variables), Pointers (`A=M`) & Arrays (`A=D+M`)',
      estimatedMinutes: 20,
      syllabusTags: ['Predefined symbols', 'Labels vs Variables', 'RAM[16]+', 'Pointers A=M', 'Array A=D+M trick'],
      sourceRefs: ['N2T_Unit4_Machine_Language_Assembler_Notes.pdf (§6–§8, WE7, WE8, WE15–WE17)', 'Book Ch. 4 & 6'],
      simpleExplanation: {
        hook: 'What is the massive difference between writing `(LOOP)` vs `@count`? And how do you touch `RAM[RAM[p]]` (a pointer!) without indirect addressing syntax?',
        paragraphs: [
          '**1. Three Kinds of Hack Symbols:**',
          '- **Predefined (23 total):** `R0..R15` (`0..15`), `SP=0`, `LCL=1`, `ARG=2`, `THIS=3`, `THAT=4`, `SCREEN=16384`, `KBD=24576`.',
          '- **Labels `(NAME)` (Pseudo-commands):** Mark a **ROM instruction address** for jumps! A `(LOOP)` declaration occupies **0 ROM words**—it binds `LOOP` to the ROM address of the *next real instruction*.',
          '- **Variables `@var`:** Any symbol NEVER declared with `(var)` and not predefined is auto-allocated a fresh **RAM address starting at `16`** (`RAM[16], RAM[17], ...`) in exact order of first appearance during Pass 2!',
          '**2. Pointers & Arrays (`A=M` and `A=D+M`):** If variable `p` holds address `100`, `@p; M=-1;` overwrites `p` itself! To reach `RAM[100]` (*dereference* pointer `p`), write **`@p; A=M; M=-1;`** (`A=M` copies the *contents* of `p` into address register `A`, so the very next `M` accesses `RAM[RAM[p]]`!). Even slicker for arrays (`base + i`, WE16): put `i` in `D`, load `@arr` (`M` holds base address), and write **`A=D+M`** (`A = i + arr_base`) in ONE instruction!!'
        ],
        analogyTitle: 'GPS Bookmark `(LABEL)` vs Storage Locker `@var` vs Treasure Map `A=M`',
        analogyBody:
          '`(LOOP)` is a bookmark stuck onto instruction line #12 in the ROM book (takes zero pages!). `@sum` is renting storage locker #16 in RAM. A pointer `@p; A=M` opens locker `p`, reads a slip saying "Go to locker #500", walks over to #500 (`A=M`), and edits locker #500!',
        stepByStep: [
          'Golden Label Rule: `(X)` defines `X -> ROM address`; it does NOT generate a machine instruction.',
          'Golden Variable Rule: First unique unlabelled `@name` -> `RAM[16]`, second -> `RAM[17]`, etc. (Watch for typos: `@indx` vs `@index` silently allocates TWO different variables!).',
          'Pointer Set (`*p = -1`): `@p; A=M; M=-1;`',
          'Pointer Copy (`*dst = *src`, WE7/WE8): `@src; A=M; D=M; @dst; A=M; M=D;`',
          'Array element (`arr[i]` where `arr` variable holds base address & `i` holds offset): `@i; D=M; @arr; A=D+M; D=M;` (reads `RAM[RAM[arr] + RAM[i]]`!).',
        ],
      },
      keyTakeaways: [
        'Predefined table MUST-KNOW: `R0..R15 = 0..15`, `SP=0, LCL=1, ARG=2, THIS=3, THAT=4`, `SCREEN=16384`, `KBD=24576`.',
        'Variables start at **RAM[16]** (why `R0..R15` take `0..15`). Labels point to **ROM** addresses and consume **0 instructions**.',
        'Pointer idiom: `@ptr; A=M;` switches `A` from "address of `ptr`" to "value stored inside `ptr`".',
        '`A=D+M` trick (WE16): computes `A = index(D) + base_pointer(M)` in a SINGLE C-instruction without overwriting `D`!',
      ],
      formulasOrSnippets: [
        {
          label: 'Pointer Copy, Array Traversal (`A=D+M`) & Array Reverse (WE8, WE16, WE17)',
          language: 'asm',
          content:
`// Copy value from RAM[R0] into RAM[R1] (*R1 = *R0):
    @R0
    A=M      // A = pointer address inside R0
    D=M      // D = RAM[*R0]
    @R1
    A=M      // A = destination pointer inside R1
    M=D      // RAM[*R1] = D

// Array Read using A=D+M trick (base ptr in R0, index in i):
    @i
    D=M      // D = i
    @R0
    A=D+M    // A = i + R0 (base)! Single instruction indexing!
    D=M      // D = arr[i]`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace Address Allocation & Pointer Update (WE14 & Pointer Check)',
          problem:
            'Suppose `RAM[16] = 200` (`ptr`), `RAM[200] = 55`. Trace:\n`@ptr; D=M; @201; M=D; @ptr; A=M; M=0;`\nWhat are `RAM[16]`, `RAM[200]`, and `RAM[201]` afterward?',
          steps: [
            '`@ptr` allocates variable `ptr -> RAM[16]`. `D=M` reads `RAM[16] = 200`.',
            '`@201; M=D;` writes `200` into `RAM[201]`.',
            '`@ptr; A=M;` sets `A = RAM[16] = 200`.',
            '`M=0;` writes `0` into `RAM[200]`! Notice `RAM[16]` (`ptr` itself) still holds `200`!',
          ],
          finalAnswer: 'RAM[16] = 200, RAM[200] = 0, RAM[201] = 200',
        },
      ],
      examTips40: [
        'EXAM FAVORITE (T6/Bug check): "If a program uses variable `@sum` at line 2 and `@Sum` at line 9, what happens?" Answer: Hack assembler is **case-sensitive**! `@sum` gets `RAM[16]` and `@Sum` silently creates a brand-new `RAM[17]` initialized to 0—a classic silent bug!',
        'Watch `@i; M=i+1` vs `@i; M=M+1`: writing `@i; M=i+1` is an illegal syntax error (`i` is not a register!).',
      ],
      commonTraps: [
        'Writing `@arr; M=M+1` when stepping through an array vs `@ptr` dereference (`A=M`): incrementing `ptr` moves the pointer (`@ptr; M=M+1`), while `@ptr; A=M; M=M+1` increments the *element* pointed to!',
        'Assuming `(LOOP)` advances the ROM Program Counter by 1—labels add **zero** to ROM address count!',
      ],
      selfCheck: [
        {
          id: '4-3-q1',
          prompt: 'Explain the exact difference between `@COUNT` when `(COUNT)` is declared later vs when `(COUNT)` is never declared anywhere.',
          answer: 'If `(COUNT)` is declared as a label, `@COUNT` resolves to the ROM instruction address immediately following `(COUNT)`. If never declared, the assembler allocates `COUNT` a variable RAM address starting at 16+.',
          reasoning: 'Labels index ROM addresses (Pass 1); undeclared user symbols allocate RAM addresses >= 16 (Pass 2).',
          marks: 2,
        },
        {
          id: '4-3-q2',
          prompt: 'Which sequence sets `RAM[RAM[5]] = -1` (treating `R5` as a pointer)?',
          options: [
            '`@5; A=M; M=-1`',
            '`@5; M=-1`',
            '`@R5; D=M; M=-1`',
            '`@5; A=A+1; M=-1`',
          ],
          answer: '`@5; A=M; M=-1`',
          reasoning: '`@5` selects R5, `A=M` loads the pointer target address into A, and `M=-1` writes -1 there.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch4-screen-keyboard-fill',
      chapterId: 4,
      code: '4.4',
      title: 'Memory-Mapped Screen Pixel Math, Masks (`@32767; D=!A`) & Keyboard (`Fill.asm`)',
      estimatedMinutes: 20,
      syllabusTags: ['Screen word & bit formulas', '256×512 grid', 'Bit 15 mask trick', 'Keyboard key codes', 'Fill.asm'],
      sourceRefs: ['N2T_Unit4_Machine_Language_Assembler_Notes.pdf (§9–§10, WE9–WE13)', 'Book Ch. 4'],
      simpleExplanation: {
        hook: 'How do you light up ONE single black pixel at `(row r, col c)` when RAM only lets you write 16 pixels at a time—and how do you prevent erasing its 15 neighbors?',
        paragraphs: [
          'The Hack Screen is **256 rows tall × 512 pixels wide** (each pixel is 1 bit: `0 = white`, `1 = black`). Because memory words are **16 bits wide**, each row of `512` pixels fits inside **`512 / 16 = 32` consecutive 16-bit words**! Total Screen words = `256 × 32 = 8,192` (`16384 .. 24575`).',
          'Wait—WATCH THE BIT ORDERING! In a Hack 16-bit word, **`bit 0` (LSB, weight `1`) is the LEFTMOST pixel** of that 16-pixel block, and **`bit 15` (MSB, `0x8000 = -32768`) is the RIGHTMOST pixel**! So pixel `(r, c)` lives at:',
          '- **`word = 16384 + (32 × r) + floor(c / 16)`**',
          '- **`bit = c mod 16`** (`2^bit` mask).',
          'Wait: how do you create mask `2^15 = 1000 0000 0000 0000₂ = -32768` (`0x8000`) when A-instructions stop at `32767`? Genius Notes WE9 trick: load `32767` (`0111 1111 1111 1111₂`) and bitwise-invert it: **`@32767; D=!A;`** -> gives `1000 0000 0000 0000₂` (`-32768`)!! Then **`M = D | M`** sets that pixel black without touching its 15 neighbors, OR **`D = !mask; M = D & M`** clears ONLY that pixel to white!',
          'For Keyboard (`@KBD = 24576`): `RAM[24576]` holds `0` when no key is pressed, or the ASCII/Hack scan code while held (`32`=Space, `48–57`=`0–9`, `65–90`=`A–Z`, `97–122`=`a–z`, `128`=Enter, `129`=Backspace, `130–133`=Left/Up/Right/Down arrows, `140`=Esc). In **`Fill.asm`**, poll `@KBD`: if `!= 0`, color all `8192` screen words `-1` (`1111111111111111` = black); if `== 0`, set all `8192` words to `0` (white)!'
        ],
        analogyTitle: 'Egg Carton Display',
        analogyBody:
          'Each row of 512 pixels is 32 16-egg cartons laid side-by-side (`16384 + 32*r + c/16`). Inside carton #k, egg 0 is on the LEFT (`bit = c % 16`). Setting 1 pixel uses bitwise OR (`| mask`) so the other 15 eggs stay intact; writing `-1` paints all 16 black at once!',
        stepByStep: [
          'Screen Word Address: `addr = 16384 + (r * 32) + (c / 16)` (integer floor division).',
          'Bit index inside word: `bit = c % 16` (`0` = leftmost LSB, `15` = rightmost MSB).',
          'Set 1 pixel BLACK safely: Put `2^bit` in `D`, set `A = word`, do `M = D | M` (OR mask!).',
          'Clear 1 pixel WHITE safely: Compute `mask`, do `@mask; D=!M`, set `A = word`, do `M = D & M` (AND-NOT clear!).',
          'Color all 16 pixels BLACK: `M = -1` (because `-1` in 16-bit 2\'s complement is `1111 1111 1111 1111₂` = all 1s!). Color all 16 WHITE: `M = 0`.',
        ],
      },
      keyTakeaways: [
        'Screen geometry: `256 rows × 512 cols`, `32 words/row`, `8192 words total` (`16384..24575`), LSB (`bit 0`) = leftmost pixel!',
        'Word formula: `word = 16384 + 32*r + floor(c/16)`; Pixel bit: `c mod 16`.',
        'Why `@32768` fails for bit 15: max A-instruction is `32767`; use **`@32767; D=!A;`** (or `@16384; D=A; D=D+A;`) to get `-32768` (`0x8000`)!',
        'Must-know Hack Keyboard codes: `0`=none, `32`=Space, `65–90`=A–Z, `128`=Newline/Enter, `129`=Backspace, `130–133`=Arrows (L/U/R/D), `140`=Esc.',
      ],
      formulasOrSnippets: [
        {
          label: 'Screen Formulas, Bit-15 Trick & Fill.asm Skeleton (Unit 4 WE9–WE13)',
          language: 'asm',
          content:
`// Screen Formulas:
//   word = 16384 + 32 * row + floor(col / 16)
//   bit  = col mod 16   (0 = leftmost bit in word, 15 = rightmost bit)

// Light pixel at bit 15 without overflowing A-instruction:
    @32767
    D=!A          // D = 1000 0000 0000 0000 (-32768)
    @wordAddr
    M=D|M         // Sets ONLY pixel 15 black, preserves pixels 0..14!

// Fill.asm Core Loop:
(LISTEN)
    @KBD
    D=M           // Read keyboard register (24576)
    @BLACK
    D;JNE         // If any key != 0, color = -1
    @color
    M=0           // Else color = 0 (white)
    @PAINT
    0;JMP
(BLACK)
    @color
    M=-1          // All 16 bits = 1
(PAINT)
    @8192
    D=A           // 8192 words total (16384..24575)
    @count
    M=D
    @SCREEN
    D=A
    @ptr
    M=D           // ptr = 16384
(DRAW_LOOP)
    @color
    D=M
    @ptr
    A=M
    M=D           // Write 16 pixels at once!
    @ptr
    M=M+1         // ptr++
    @count
    M=M-1
    D=M
    @DRAW_LOOP
    D;JGT         // Repeat all 8192 words
    @LISTEN
    0;JMP`,
        },
      ],
      workedExamples: [
        {
          title: 'Locate & Turn ON Pixel at Row 10, Column 35',
          problem: 'Find the exact `word` address and `bit` mask for pixel `(r = 10, c = 35)` and write Hack ASM to set ONLY that pixel black.',
          steps: [
            '`word = 16384 + (32 × 10) + floor(35 / 16) = 16384 + 320 + 2 = 16706`.',
            '`bit = 35 mod 16 = 3` (since `35 = 2×16 + 3`).',
            'Mask value for bit 3 = `2^3 = 8` (`0000 0000 0000 1000₂`).',
            'Hack ASM: `@8; D=A; @16706; M=D|M;` (Notice OR preserves the other 15 pixels in word `16706`!).',
          ],
          finalAnswer: 'Word = 16706, Bit = 3 (mask = 8); `@8; D=A; @16706; M=D|M`',
        },
      ],
      examTips40: [
        'ALWAYS check whether a Screen question uses `16384 + 32*r + c/16` (`r=0..255, c=0..511`). Double-check arithmetic: `32 × r` plus integer quotient `c / 16`, NOT `r × 512`!',
        'Examiners love asking: "Why write `M=-1` instead of `M=65535` or `M=1` to blacken 16 pixels?" Answer: `1` only lights the single leftmost pixel (`000...001`), while `65535` won\'t fit in `@value` (`max 32767`), whereas `-1` in 16-bit 2\'s complement is `1111 1111 1111 1111` (all 16 pixels black) in ONE instruction!',
      ],
      commonTraps: [
        'Thinking `M = 1` turns all 16 pixels black (it turns on ONLY 1 pixel—pixel 0—and erases the other 15 to white!).',
        'Overwriting all 16 pixels with `M = mask` instead of `M = D | M` when asked to set a single pixel without clearing neighbors.',
      ],
      selfCheck: [
        {
          id: '4-4-q1',
          prompt: 'Find the RAM word address and bit index (`0..15`) for Screen pixel `(row = 5, col = 50)`.',
          answer: 'Word = `16547` (`16384 + 32×5 + floor(50/16) = 16384 + 160 + 3 = 16547`); Bit = `2` (`50 mod 16 = 2`, mask `2^2 = 4`).',
          reasoning: '32 words per row × 5 rows = 160; 50 / 16 = 3 remainder 2.',
          marks: 2,
        },
        {
          id: '4-4-q2',
          prompt: 'How do you generate the 16-bit mask for `bit 15` (`0x8000` / `-32768`) in Hack assembly?',
          options: ['`@32767` then `D=!A`', '`@32768` then `D=A`', '`@-32768` then `D=A`', '`@15` then `D=A`'],
          answer: '`@32767` then `D=!A`',
          reasoning: 'A-instructions only accept 0..32767. Complementing 0111 1111 1111 1111 gives 1000 0000 0000 0000 (-32768).',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch4-two-pass-assembler',
      chapterId: 4,
      code: '4.5',
      title: 'Two-Pass Assembler Algorithm, SymbolTable & Modules',
      estimatedMinutes: 20,
      syllabusTags: ['Two-pass assembler', 'Forward references', 'Pass 1 ROM counter', 'Pass 2 RAM[16]+', 'Parser/Code/SymbolTable'],
      sourceRefs: ['N2T_Unit4_Machine_Language_Assembler_Notes.pdf (§12–§13, WE14, WE18–WE19)', 'Book Ch. 6'],
      simpleExplanation: {
        hook: 'How can line 2 say `@LOOP_END; 0;JMP` when `(LOOP_END)` isn\'t even defined until line 40?!',
        paragraphs: [
          'That puzzle—using a label BEFORE it is defined—is called a **Forward Reference**! A single top-to-bottom pass fails because at line 2 the assembler has no clue what ROM address `(LOOP_END)` will land on at line 40.',
          'Solution: the **Two-Pass Assembler**:',
          '**Initialization:** Create `SymbolTable` preloaded with all 23 predefined symbols (`SP=0`, `LCL=1`, `ARG=2`, `THIS=3`, `THAT=4`, `R0..R15=0..15`, `SCREEN=16384`, `KBD=24576`).',
          '**Pass 1 (Build ROM Label Table ONLY):** Read line by line keeping `romAddr = 0`. Strip whitespace and `// comments`. If blank, skip. If it\'s a label `(LABEL)`, record `SymbolTable.addEntry(LABEL, romAddr)` WITHOUT incrementing `romAddr`! If it\'s a real A- or C-instruction, increment `romAddr += 1` (do NOT allocate variables yet!).',
          '**Pass 2 (Translate & Allocate Variables):** Rewind to line 0 with `nextVarAddr = 16`. For every C-instruction, encode `"111" + code.comp() + code.dest() + code.jump()`. For every A-instruction `@sym`: if numeric constant, convert to 15-bit binary `"0" + bin15`; else look up `sym` in `SymbolTable`! If found (predefined OR label from Pass 1!), use its address; if NOT found, assign `sym -> nextVarAddr`, increment `nextVarAddr += 1`, and emit `"0" + bin15`!'
        ],
        analogyTitle: 'Indexing a Textbook Before Printing Page Links',
        analogyBody:
          'Pass 1 walks through the manuscript putting sticky tabs on section headers `(CH2)` while counting ONLY real content pages (ignoring bookmarks!). Pass 2 rewrites every `"see (CH2)"` using the exact page number recorded in Pass 1—and creates new locker numbers starting at RAM[16] whenever a fresh variable name appears!',
        stepByStep: [
          'Book Ch. 6 Architecture = 4 cleanly separated modules: `Parser` (strips comments/whitespace, exposes `instructionType`, `symbol`, `dest`, `comp`, `jump`), `Code` (maps mnemonics -> binary bits), `SymbolTable` (hash map), and `Main` (drives Pass 1 + Pass 2 -> `.hack` text file).',
          'WHY Pass 1 MUST finish BEFORE variable allocation starts: otherwise a forward label `@CHECK` encountered on line 3 would mistakenly be allocated as RAM variable `16` before Pass 1 reaches `(CHECK)` at ROM `17`! (WE18/WE19 classic exam check!).',
          'Notice label vs variable address clash guard: `ROM` addresses and `RAM` addresses are separate memories (`CHECK` can sit at ROM `17` while variable `where` sits at RAM `17`!).',
        ],
      },
      keyTakeaways: [
        'Pass 1 handles **Labels `(X)` ONLY** (maps `X -> current ROM address`, does NOT increment `romAddr` for `(X)` or blank/comment lines).',
        'Pass 2 translates instructions to 16-bit binary strings (`"0" + 15 bits` or `"111" + a + cccccc + ddd + jjj`) AND allocates **Variables starting at `RAM[16]`**.',
        'Good assembler habits (Notes §12): report line-numbered errors clearly, refuse to write broken `.hack` output on error, and optionally emit a **source map** linking ROM addresses back to `.asm` line numbers for debugging.',
      ],
      formulasOrSnippets: [
        {
          label: 'Trace Pass 1 & Pass 2 on Mixed Labels/Variables (WE14 / WE18 / WE19 Style)',
          language: 'asm',
          content:
`// Input .asm:             | Pass 1 (ROM addr) | Pass 2 Output (16-bit binary)
// -----------------------------------------------------------------------------
   @i          // line 1   | ROM 0             | var 'i' -> RAM[16]: 0000000000010000
   M=1         // line 2   | ROM 1             | 1110111111001000 (M=1)
   @LOOP_END   // line 3   | ROM 2 (forward!)  | label found from Pass 1 (ROM 6)!
   0;JMP       // line 4   | ROM 3             | 1110101010000111 (0;JMP)
(WORK)         // line 5   | (LABEL: WORK = 4, ROM stays 4!)
   @sum        // line 6   | ROM 4             | var 'sum' -> RAM[17]: 0000000000010001
   M=0         // line 7   | ROM 5             | 1110101010001000 (M=0)
(LOOP_END)     // line 8   | (LABEL: LOOP_END = 6, ROM stays 6!)
   @LOOP_END   // line 9   | ROM 6             | 0000000000000110 (@6)`,
        },
      ],
      workedExamples: [
        {
          title: 'Hand-Assemble `(LOOP)` Forward Reference + Variables (Unit 4 Exam Classic)',
          problem:
            'Trace Pass 1 & Pass 2 for:\n`0: @flag` / `1: M=0` / `2: @DONE` / `3: 0;JMP` / `(SKIP)` / `4: @count` / `5: M=1` / `(DONE)` / `6: @DONE` / `7: 0;JMP`. List the complete `SymbolTable` after Pass 2.',
          steps: [
            'Pass 1 counts real instructions `0..7`, recording labels whenever `(LABEL)` appears:',
            '  - `(SKIP)` appears right before ROM `4` -> `SKIP -> 4`.',
            '  - `(DONE)` appears right before ROM `6` -> `DONE -> 6`.',
            'Pass 2 assigns variables (first seen unseen symbols) starting at `16`:',
            '  - `@flag` -> not in table -> `flag -> 16`.',
            '  - `@DONE` -> ALREADY in table (`6`) from Pass 1 -> emits `0000000000000110`.',
            '  - `@count` -> not in table -> `count -> 17`.',
          ],
          finalAnswer: 'SymbolTable custom entries: SKIP=4 (ROM), DONE=6 (ROM), flag=16 (RAM), count=17 (RAM)',
        },
      ],
      examTips40: [
        'For any "Trace Pass 1 and Pass 2" 5M/8M question, draw TWO clean tables: (1) Instruction-by-instruction ROM counter table showing skipped lines/comments/labels, (2) Final SymbolTable (`Predefined + Labels (ROM) + Variables (RAM 16+)`), plus final 16-bit binary output!',
        'Don\'t count `(LABEL)` lines or comment lines toward ROM addresses—missing that shifts EVERY label address by +1!',
      ],
      commonTraps: [
        'Incrementing `romAddr` on `(LABEL)` lines during Pass 1 (off-by-1 bug on every label!).',
        'Allocating RAM[16]+ for `@DONE` during Pass 1 instead of waiting for Pass 2 (breaks forward references!).',
        'Forgetting `a`-bit (`instruction[12]`) when assembling `D=M` (`a=1`) vs `D=A` (`a=0`).',
      ],
      selfCheck: [
        {
          id: '4-5-q1',
          prompt: 'Why cannot the Hack Assembler resolve symbols and translate instructions in a single pass?',
          answer: 'Because of forward references: an A-instruction like `@END` may appear near the top of the file before `(END)` is declared near the bottom. Pass 1 must scan all labels first so Pass 2 knows every label\'s ROM address.',
          reasoning: 'Without Pass 1, `@END` would look like an undeclared variable and wrongly get assigned RAM[16+].',
          marks: 2,
        },
        {
          id: '4-5-q2',
          prompt: 'In Pass 1, if `romAddr = 12` just before `(INNER)` followed by `@x` and `D=M`, what ROM address does `(INNER)` map to, and what is `romAddr` after `D=M`?',
          options: ['INNER = 12, romAddr = 14', 'INNER = 13, romAddr = 15', 'INNER = 12, romAddr = 15', 'INNER = 16, romAddr = 14'],
          answer: 'INNER = 12, romAddr = 14',
          reasoning: '(INNER) takes 0 ROM space so INNER=12; @x is ROM 12 and D=M is ROM 13, leaving next romAddr=14.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch4-toolchain-syscalls-security',
      chapterId: 4,
      code: '4.6',
      title: 'Toolchain (Compiler–Assembler–Linker–Loader), System Calls & Buffer Overflow Security',
      estimatedMinutes: 15,
      syllabusTags: ['Compiler/Assembler/Linker/Loader', 'System calls vs MMIO', 'Buffer overflow', 'ROM code-overwrite immunity'],
      sourceRefs: ['N2T_Unit4_Machine_Language_Assembler_Notes.pdf (§14–§16, T10–T12, P13–P16)'],
      simpleExplanation: {
        hook: 'How does your code travel from human C/Jack source to running silicon—and why can\'t a buffer overflow overwrite Hack\'s executable code?',
        paragraphs: [
          '**1. The 4-Stage Software Toolchain (§14):** High-level code goes through: (1) **Compiler** (translates high-level C/Jack -> Assembly / VM code), (2) **Assembler** (resolves symbols & converts mnemonic `.asm` -> machine binary `.hack`), (3) **Linker** (combines separate object files & libraries like `Math` or `printf`, resolving external cross-file symbols into one executable), and (4) **Loader** (places executable into memory, allocates runtime stack/heap, sets `PC` to entry point). *(Hack uses Compiler -> VM -> Assembler -> CPU Emulator loading straight into `ROM32K`.)*',
          '**2. System Calls vs Direct I/O (§15):** On Linux/Windows, user apps CANNOT touch screen pixels or keyboard hardware directly—**privilege rings** force apps to issue a software **System Call** (`syscall` trap into OS kernel) so the OS validates permissions and drives hardware safely. In contrast, bare-metal Hack has NO kernel/privilege rings: user code writes directly to `SCREEN` (`16384..24575`) and reads `KBD` (`24576`)—simple and fast, zero isolation!',
          '**3. Security: Buffer Overflow vs Hack Harvard Immunity (§16):** On a classic **Von Neumann** CPU where stack variables, return addresses, AND machine code share ONE RAM space, writing past the end of a RAM buffer (a **buffer overflow**) can overwrite a function return address or inject executable shellcode! Look at Hack: instructions live strictly in **read-only `ROM32K`** while data lives in **`Memory` (`RAM16K`)**—the Hack CPU CANNOT write to `ROM` and CANNOT execute bytes stored in `RAM`, making classic RAM code-injection impossible (though bugs in RAM data/pointers can still crash logic!).'
        ],
        analogyTitle: 'Theater Stage vs Control Booth',
        analogyBody:
          'Von Neumann puts actors (data) and the script (instructions) on the same table—if an actor spills ink past their page (buffer overflow), they alter the script! Hack puts the script inside a locked glass projection booth (**ROM32K**) while actors only touch props in RAM—no matter how much data overflows in RAM, the script in ROM cannot be overwritten or executed from RAM.',
        stepByStep: [
          'Toolchain order: Source -> **Compiler** -> `.asm` -> **Assembler** -> Object `.o`/`.hack` -> **Linker** -> Executable -> **Loader** -> Running Memory + `PC=0`.',
          'System Call flow (Real OS): User Program -> `syscall` trap (switches User -> Kernel mode) -> OS Driver accesses Hardware -> Returns safely to User mode.',
          'Compare Hack vs Modern OS I/O: Hack = direct MMIO (`@SCREEN`, `@KBD`) with zero protection; Modern OS = kernel-mediated `syscalls` + virtual memory isolation.',
          'Security takeaway: Hack\'s **Harvard + Read-Only ROM split** blocks code injection & instruction modification in RAM.',
        ],
      },
      keyTakeaways: [
        'Assembler vs Linker vs Loader: Assembler translates ONE `.asm` file to machine code; Linker merges multiple object modules/libraries; Loader loads program into memory & starts execution.',
        'Real OS protects hardware with Kernel Mode + System Calls; Hack gives bare-metal direct Memory-Mapped I/O access.',
        'Buffer overflow occurs when out-of-bounds writes corrupt adjacent RAM data/return addresses; Hack\'s separate read-only `ROM32K` prevents overwriting or executing instructions from RAM.',
      ],
      formulasOrSnippets: [
        {
          label: 'Toolchain Pipeline & Hack Security Boundary Summary (Unit 4 Notes §14–§16)',
          language: 'formula',
          content:
`Toolchain : High-Level Code -> [Compiler] -> .asm -> [Assembler] -> .o/.hack -> [Linker] -> Exe -> [Loader] -> RAM/ROM
I/O Model : Modern OS = User Mode --(syscall trap)--> Kernel OS Driver -> Hardware
            Hack      = Direct MMIO (@SCREEN 16384..24575, @KBD 24576), no privilege isolation
Security  : Von Neumann shared RAM  -> Data overflow can overwrite code / return addr
            Hack Harvard (ROM + RAM)-> CPU executes ONLY ROM32K; writeM writes ONLY Memory/RAM`,
        },
      ],
      workedExamples: [
        {
          title: 'Why Can\'t a Buggy Pointer Loop Corrupt Hack Machine Instructions?',
          problem: 'Suppose a buggy Hack assembly pointer loop starts writing `0` past the end of an array (`RAM[16380]`, `RAM[16381]`, ..., `RAM[20000]`). What DOES get corrupted and what DOES NOT?',
          steps: [
            'Writes at `16000..16383` corrupt other variables/stack in `RAM16K`.',
            'Writes at `16384..20000` fall into `Screen` MMIO—turning pixels white/striped visibly on screen!',
            'Machine instructions live in `ROM32K`, which has NO `load`/`write` pin (`CPU` has `writeM` wired ONLY to `Memory`, never `ROM32K`). So instructions in ROM stay 100% intact and unexecuted from RAM!',
          ],
          finalAnswer: 'Corrupts RAM variables and Screen pixels; ROM machine code remains completely untouchable.',
        },
      ],
      examTips40: [
        'For any 2-mark "Compiler vs Assembler vs Linker vs Loader" question, state ONE crisp verb per stage: Compiler compiles high-level -> asm/IR; Assembler converts `.asm` -> binary machine code; Linker resolves cross-file library symbols into one binary; Loader places it in memory and sets `PC`.',
        'Tie Unit 4 §16 back to Unit 3 Harvard Architecture for instant mentor-level 40/40 polish: separate ROM32K + read-only instruction bus blocks RAM code-injection!',
      ],
      commonTraps: [
        'Confusing Linker (merges multiple object modules & libraries statically before load) with Loader (allocates memory & sets PC at run time).',
        'Saying Hack is immune to ALL bugs — Hack is immune to *instruction modification / RAM code execution*, NOT data/screen corruption from runaway pointers!',
      ],
      selfCheck: [
        {
          id: '4-6-q1',
          prompt: 'How do Modern OS System Calls differ from Hack\'s I/O model (`@SCREEN`, `@KBD`)?',
          answer: 'Modern OSes isolate user programs from hardware using privilege modes and require a `syscall` trap into the OS kernel to access display/keyboard safely, whereas bare-metal Hack uses direct Memory-Mapped I/O without kernel protection.',
          reasoning: 'Hack executes directly in single hardware mode.',
          marks: 2,
        },
        {
          id: '4-6-q2',
          prompt: 'Why is classic shellcode injection via RAM buffer overflow impossible on the Hack hardware?',
          options: [
            'Instructions live in read-only ROM32K and the PC never fetches instructions from data RAM',
            'Hack RAM checks array bounds in hardware',
            'Hack has an OS kernel MMU',
            'Keyboard blocks malicious ASCII codes',
          ],
          answer: 'Instructions live in read-only ROM32K and the PC never fetches instructions from data RAM',
          reasoning: 'Because ROM32K has no write path from CPU and CPU fetches solely from ROM32K (Harvard separation).',
          marks: 1,
        },
      ],
    },
  ],
};
