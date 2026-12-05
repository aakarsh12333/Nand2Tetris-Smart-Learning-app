import { StudyChapter } from '../types/study';

export const CHAPTER_3: StudyChapter = {
  id: 3,
  unitLabel: 'Chapter 3 · Unit 3',
  title: 'CPU Architecture',
  bookMapping: 'Nand2Tetris Book Ch. 5 + Unit 3 CPU Architecture Notes (14 pages)',
  hours: 11,
  courseOutcomes: 'CO2 & CO3 · Architect the Hack CPU, control decoding, fetch-execute cycle & performance tradeoffs',
  summary:
    'We now plug our ALU (Chapter 1) and Registers/RAM/PC (Chapter 2) together into the thinking brain of the machine: the Hack CPU and Computer. Chapter 3 demystifies the Stored Program Concept, Von Neumann vs Harvard architectures, every single control wire of the 16-bit C-instruction (`111 a c1..c6 d1..d3 j1..j3`), Fetch–Decode–Execute timing, Microprogramming vs Hardwired control, RISC vs CISC, and 5-stage Pipelining.',
  examFocusSummary:
    'High-yield 40/40 targets: Hack Computer 3-chip diagram, Von Neumann Bottleneck & Hack Harvard split, i15 instruction-type gating (CRITICAL `A`/`loadA` trap!), ALU flags (`zr, ng, pos = NOT(zr OR ng)`) + Jump logic formula, 16-bit overflow trap (`32767+1`), `AM=M+1` single-cycle timing, tracing WE7/WE8 loops, Hardwired vs Microprogrammed control, `Time = IC × CPI × CycleTime`, and 5-stage Pipeline hazards.',
  missingAlerts: [
    'Syllabus mentions "Waveform inspection via open-source tools (GTKWave / ModelSim)". N2T_Unit3_CPU_Architecture_Notes.pdf covers 5-layer CPU build & regression testing but does not contain GTKWave/ModelSim VCD/Verilog scripts.',
  ],
  topics: [
    {
      id: 'ch3-hack-computer-stored-program',
      chapterId: 3,
      code: '3.1',
      title: 'Hack Computer Top-Level, Stored Program & Von Neumann vs Harvard',
      estimatedMinutes: 16,
      syllabusTags: ['Computer.hdl', 'ROM32K/CPU/Memory', 'Stored Program', 'Von Neumann Bottleneck', 'Harvard Architecture'],
      sourceRefs: ['N2T_Unit3_CPU_Architecture_Notes.pdf (§1–§2)', 'Book Ch. 5'],
      simpleExplanation: {
        hook: 'Why doesn\'t your laptop need someone with a screwdriver rewiring circuits every time you switch from Chrome to VS Code?',
        paragraphs: [
          'Early machines (1940s) were fixed-function calculators: changing the task meant literally unplugging cables. The **Stored Program Concept** (Von Neumann, 1945) solved that forever: treat **program instructions as ordinary numbers** stored right inside memory alongside data! Changing the numbers in memory reprograms the exact same hardware.',
          'Wait—putting instructions and data on the SAME single bus creates a traffic jam called the **Von Neumann Bottleneck**: the CPU can\'t fetch the next instruction and read/write RAM data on the exact same wire simultaneously.',
          '**Harvard Architecture** solves that traffic jam by separating **Instruction Memory (`ROM32K`)** and **Data Memory (`Memory`)** onto independent busses! And Hack? Hack is a clever hybrid: conceptually **Stored Program** (instructions sit in memory, tracked by PC), physically wired with **Harvard separate busses** (`ROM32K` feeds `instruction` on the left while `Memory` transfers `inM/outM` on the right)!'
        ],
        analogyTitle: 'Chef & Kitchen Doors (Notes §2 Analogy)',
        analogyBody:
          'Von Neumann = a chef with ONE narrow swinging door for both recipes AND ingredients—can only carry one at a time (bottleneck!). Harvard = TWO separate doors: recipes come cleanly from the instruction shelf (`ROM32K`) while ingredients travel through the data door (`Memory`) in parallel!',
        stepByStep: [
          '`Computer.hdl` contains ONLY 3 sub-chips + 1 input (`reset`):',
          '1) `ROM32K(address=pc, out=instruction);` — 32K × 16-bit read-only Instruction Memory.',
          '2) `CPU(inM=inM, instruction=instruction, reset=reset, outM=outM, writeM=writeM, addressM=addressM, pc=pc);` — executes instructions.',
          '3) `Memory(in=outM, load=writeM, address=addressM, out=inM);` — Data RAM + Screen + Keyboard.',
        ],
      },
      keyTakeaways: [
        'Hack `Computer` needs ZERO logic gates of its own—just 3 chips (`ROM32K`, `CPU`, `Memory`) wired in a loop.',
        'Stored Program Concept: instructions are binary data stored in memory, sequentially fetched using the PC.',
        'Von Neumann = shared memory & single bus (causes Von Neumann Bottleneck); Harvard = separate instruction & data memories/busses (used in Hack, microcontrollers, and modern L1i/L1d split caches!).',
        '`reset=1` forces `pc` back to `0` (`ROM[0]`), restarting the stored program.',
      ],
      formulasOrSnippets: [
        {
          label: 'Hack Top-Level Computer.hdl & Architecture Comparison',
          language: 'hdl',
          content:
`CHIP Computer {
    IN reset; // 1 = restart program at ROM[0], 0 = continue running
    PARTS:
    ROM32K(address=pc, out=instruction);
    CPU(inM=inM, instruction=instruction, reset=reset,
        outM=outM, writeM=writeM, addressM=addressM, pc=pc);
    Memory(in=outM, load=writeM, address=addressM, out=inM);
}

// Von Neumann : Single shared memory + 1 bus -> Von Neumann Bottleneck
// Harvard     : Separate Instruction Memory (ROM32K) + Data Memory (RAM/MMIO) -> Parallel fetch + data
// Hack Hybrid : Stored Program (uses PC + binary ROM instructions) + Harvard separate busses`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace Signal Flow Around `Computer.hdl` in One Instruction',
          problem: 'Suppose `pc = 5` and `ROM[5]` holds `@100`. Trace what happens on all wires of `Computer.hdl`.',
          steps: [
            '`CPU` puts `pc = 5` onto `ROM32K.address`.',
            '`ROM32K` outputs `instruction = 0000 0000 0110 0100` (`@100`) to `CPU`.',
            '`CPU` decodes `@100`, stores `100` into register `A` on the clock tick, sets `writeM = 0`, `addressM = 100`, and increments `pc` to `6`.',
            '`Memory` continuously puts `RAM[100]` onto `inM` ready for the next instruction (`ROM[6]`).',
          ],
          finalAnswer: 'pc -> ROM32K -> instruction -> CPU -> addressM/outM/writeM -> Memory -> inM',
        },
      ],
      examTips40: [
        'Unit 3 Exam Trap (T1): "Is Hack Von Neumann or Harvard?" Write BOTH nuances for full marks: "It follows the **Stored-Program** paradigm (instructions stored in binary memory), wired in a **Modified/Harvard** split with separate `ROM32K` instruction bus and `Memory` data bus—avoiding the Von Neumann Bottleneck."',
        'In `Computer.hdl` diagrams, always label wire directions AND bit widths (`pc[15]`, `instruction[16]`, `addressM[15]`, `inM[16]`, `outM[16]`, `writeM` 1-bit)!',
      ],
      commonTraps: [
        'Writing `ROM16K` instead of `ROM32K` (`pc` is 15 bits = `2^15 = 32,768` instruction words!).',
        'Forgetting `inM` is an INPUT to `CPU` (from `Memory`) and `outM` is an OUTPUT from `CPU` (to `Memory`).',
      ],
      selfCheck: [
        {
          id: '3-1-q1',
          prompt: 'What is the Von Neumann Bottleneck, and how does Hack avoid it?',
          answer: 'The Von Neumann Bottleneck is the throughput limit caused by sharing a single memory bus for both instruction fetches and data reads/writes. Hack avoids it via separate ROM32K (instruction) and Memory (data) busses (Harvard layout).',
          reasoning: 'Parallel fetch and data memory access happen cleanly in the same cycle.',
          marks: 2,
        },
        {
          id: '3-1-q2',
          prompt: 'How many address bits connect `CPU.pc` to `ROM32K`, and why?',
          options: ['15 bits (2^15 = 32,768 instructions)', '16 bits', '14 bits', '13 bits'],
          answer: '15 bits (2^15 = 32,768 instructions)',
          reasoning: 'ROM32K holds 32,768 words, requiring 15 address lines pc[0..14] (notice PC output is 16 bits inside CPU, sliced out as pc[0..14]).',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch3-cpu-internals',
      chapterId: 3,
      code: '3.2',
      title: 'Hack CPU Internals, Registers (`A, D`) & Control Word Gating',
      estimatedMinutes: 22,
      syllabusTags: ['CPU.hdl', 'A & D registers', 'Mux16 A/M', 'i15 gating', '111 a c1..c6 d1..d3 j1..j3'],
      sourceRefs: ['N2T_Unit3_CPU_Architecture_Notes.pdf (§3–§4, T1–T5)', 'Book Ch. 5'],
      simpleExplanation: {
        hook: 'Open up the Hack CPU box—what are the ONLY 6 parts inside, and why does ONE wrong wire near bit `i15` ruin every `@constant` instruction?',
        paragraphs: [
          'The entire Hack CPU consists of just **6 components**: `A` Register, `D` Register, `ALU`, `PC`, TWO `Mux16`s, and simple combinational **Control Logic**!',
          'Think about how **3 clever integration ideas** make everything fit together:',
          '1) **The `A`-Register Triple Role:** Depending on the instruction, `A` acts as (a) a **Data literal** (`@17` puts `17` into `A`), (b) a **RAM Address** (`addressM = A[0..14]`, pointing `M = RAM[A]`), OR (c) a **ROM Jump Target** (`PC` loads `A` on jumps)!',
          '2) **Instruction Multiplexer (`Mux16 #1` before `A`):** Either `instruction` itself (`@value`, `i15=0`) OR `ALU out` (`A=D+1`, `i15=1`) enters the `A` register, controlled by **`i15`**!',
          '3) **`A` vs `M` ALU Input Multiplexer (`Mux16 #2` on ALU `y`):** ALU `x` ALWAYS reads `D`. ALU `y` reads `A` (when `a`-bit `i12 = 0`) OR `inM` (when `a`-bit `i12 = 1`)!',
          'CRITICAL SAFETY RULE (`i15` gating!): An A-instruction (`0vvvv...`) ALSO has bits `d1, d2, d3, j1..j3` in positions `0..5` as part of the number! You MUST AND control signals with `i15` (`loadD = i15 & d2`, `writeM = i15 & d3`, `jump = i15 & jumpCond`) so `@value` doesn\'t accidentally corrupt `D`, overwrite RAM, or randomly jump!! Wait—what about `loadA`? `A` loads on **EITHER** an A-instruction (`~i15`) **OR** a C-instruction with `d1=1`: **`loadA = (~i15) OR (i15 AND d1)`** (equivalently `~i15 | d1`)!'
        ],
        analogyTitle: 'Railway Signalman Checking Bit `i15` First',
        analogyBody:
          'If a train carries cargo (`A-instruction`, `i15 = 0`), the stationmaster ignores the destination/jump stickers painted on the boxes (`d2, d3, j1..j3`) and sends the entire box straight into storage track `A`. Only if the flag reads Engine (`C-instruction`, `i15 = 1`) do the ALU, RAM write, and Jump switches get power!',
        stepByStep: [
          'C-instruction 16-bit layout (MSB `i15` down to LSB `i0`): `1  1  1  | a | c1 c2 c3 c4 c5 c6 | d1 d2 d3 | j1 j2 j3`',
          '`i15` (`1`=C-instr, `0`=A-instr); `i14..i13` = unused (`11`); `i12` = `a` bit (`0`->ALU uses `A`, `1`->ALU uses `M`).',
          '`i11..i6` (`c1..c6`) -> directly wired to ALU `zx, nx, zy, ny, f, no`!',
          '`i5..i3` (`d1, d2, d3`) -> Destination bits: `d1`=`A`, `d2`=`D`, `d3`=`M` (`writeM`).',
          '`i2..i0` (`j1, j2, j3`) -> Jump bits: `j1`=`<0`, `j2`=`==0`, `j3`=`>0`.',
        ],
      },
      keyTakeaways: [
        'MOST IMPORTANT EXAM EQUATIONS: `loadA = ~i15 | d1`, `loadD = i15 & d2`, `writeM = i15 & d3`, `loadPC = i15 & jumpCond`.',
        'Mux1 before `A`: `sel = i15` (`a = instruction`, `b = aluOut` -> A-instr puts `instruction` in A; C-instr puts `aluOut` in A).',
        'Mux2 before ALU `y`: `sel = i15 & i12` (or simply `i12` since ALU output is only stored/used when `i15=1`).',
        'Notice `addressM = A_out[0..14]` (15 bits) and `pc = PC_out[0..14]` (15 bits).',
        'Register `A` has three mutually exclusive roles per instruction—which is why `@LOOP; 0;JMP` loads `LOOP` into `A` BEFORE jumping (never mix RAM addressing and branching in the same line!).',
      ],
      formulasOrSnippets: [
        {
          label: 'Hack C-Instruction Bit Map & Gated CPU Control Equations',
          language: 'hdl',
          content:
`// Bit index:  15  14 13 | 12 | 11 10  9  8  7  6 |  5  4  3 |  2  1  0
// Meaning  :   1   1  1 |  a | c1 c2 c3 c4 c5 c6 | d1 d2 d3 | j1 j2 j3
//                        ^     \______ALU______/    A  D  M   <  =  >

// CRITICAL GATING (prevents A-instruction bits 0..12 from corrupting state!):
// loadA  = Not(i15) OR (i15 AND d1)      [Equiv: Not(i15) OR d1]
// loadD  = i15 AND d2
// writeM = i15 AND d3
// selAM  = i15 AND a   (i12)             [0 = A, 1 = inM]
// loadPC = i15 AND ((j1 & ng) | (j2 & zr) | (j3 & pos))`,
        },
      ],
      workedExamples: [
        {
          title: 'Decode C-Instruction `1111 0100 1101 0000` Step-by-Step',
          problem: 'Decode `111 1 010011 010 000` into Hack assembly and list every CPU control wire.',
          steps: [
            '`i15 = 1` -> C-instruction!',
            '`a = i12 = 1` -> ALU `y` input comes from `inM` (`M`), NOT `A`.',
            '`c1..c6 = 010011` -> ALU function = `x - y` -> with `x=D, y=M`, comp is `D - M`.',
            '`d1 d2 d3 = 010` -> `d2 = 1` -> destination is `D` (`loadD=1`, `writeM=0`, `loadA=0`).',
            '`j1 j2 j3 = 000` -> no jump (`loadPC=0`, `PC` increments).',
          ],
          finalAnswer: 'D = D - M (loadD=1, selAM=1, comp=010011, jump=none)',
        },
      ],
      examTips40: [
        'Unit 3 Exam Guaranteed Question (T2/P4): "What breaks if `writeM` or `loadD` is connected directly to `d3`/`d2` WITHOUT `AND i15`?" Explain clearly: an A-instruction like `@8` (`0000 0000 0000 1000`) has bit `3 = 1` (`d3` position!). Without `i15` gating, `@8` would accidentally overwrite `RAM[A]` with garbage!',
        'Also know why `A` cannot simultaneously address `RAM` AND specify a `Jump` target in one instruction: `A` only holds ONE 15-bit address at a time (e.g., if `A` holds `RAM[20]` for `M`, jumping loads `PC=20`, NOT your loop label!).',
      ],
      commonTraps: [
        'Gating `loadA` with `i15 AND d1` — WRONG! That prevents A-instructions (`i15=0`) from ever loading constants into `A`! Must be `(~i15) OR d1`.',
        'Wiring `ALU x` to `A` and `ALU y` to `D` — WRONG! In Hack ALU codes, `x` is ALWAYS `D` and `y` is ALWAYS `A/M` (look up `001100 = x = D`, `110000 = y = A/M`).',
      ],
      selfCheck: [
        {
          id: '3-2-q1',
          prompt: 'Suppose a student forgets to gate `writeM` with `i15` (writes `writeM = instruction[3]`). What happens when `@8` executes?',
          answer: 'Binary `@8` is `0000 0000 0000 1000`, so `instruction[3] = 1`! The CPU falsely asserts `writeM = 1` and overwrites `RAM` during an A-instruction.',
          reasoning: 'Every C-instruction control bit (d2, d3, j1..j3) is only valid when i15 = 1.',
          marks: 2,
        },
        {
          id: '3-2-q2',
          prompt: 'Decode `1110 1111 1101 0000` into Hack assembly.',
          options: ['D=D+1', 'D=A+1', 'M=D+1', 'A=A+1'],
          answer: 'D=D+1',
          reasoning: 'i15=1, a=0, c1..c6=011111 (x+1 -> D+1), d1..d3=010 (D), j=000.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch3-alu-flags-jumps',
      chapterId: 3,
      code: '3.3',
      title: 'ALU Flags (`zr`, `ng`, `pos`), Jump Logic Formula & Overflow Trap',
      estimatedMinutes: 16,
      syllabusTags: ['zr/ng/pos flags', 'Jump logic formula', 'All 8 jump mnemonics', '16-bit overflow trap'],
      sourceRefs: ['N2T_Unit3_CPU_Architecture_Notes.pdf (§5, T3, T7)', 'Book Ch. 5'],
      simpleExplanation: {
        hook: 'The ALU only gives TWO status flags (`zr` and `ng`)—no "greater than" flag and no "overflow" flag! How do all 8 jumps (`JGT, JEQ, JGE, JLT, JNE, JLE, JMP`) still work?',
        paragraphs: [
          'Every signed 16-bit integer `out` falls into strictly ONE of three buckets: negative (`ng=1`), zero (`zr=1`), or strictly positive (`pos`)! Since "positive" just means "neither negative nor zero", one NOR gate computes it: **`pos = NOT(zr OR ng)`**.',
          'Now look at the 3 jump bits `j1 j2 j3`: `j1` says "jump if `< 0` (`ng`)", `j2` says "jump if `== 0` (`zr`)", `j3` says "jump if `> 0` (`pos`)". Wire them together with 3 ANDs and 2 ORs: **`jumpCond = (j1 AND ng) OR (j2 AND zr) OR (j3 AND pos)`**, and gate with `i15`: **`loadPC = i15 AND jumpCond`**!',
          'WATCH OUT FOR THE **16-BIT SIGNED OVERFLOW TRAP** (Notes §5): Suppose `x = 32767` and `y = -1` and you test `if x > y` by computing `D = x - y; D;JGT`. Mathematically `32767 - (-1) = +32768`, which OVERFLOWS 16-bit signed capacity and wraps to **`-32768`** (`ng = 1`!) — so `JGT` DOES NOT JUMP even though `32767 > -1`! Always guard or avoid huge differences!'
        ],
        analogyTitle: 'Three Traffic Gates on the Number Line',
        analogyBody:
          'Split the number line into Left (`<0`: `ng`), Center (`0`: `zr`), and Right (`>0`: `pos`). The 3 bits `(j1, j2, j3)` simply check which regions are open: `JNE` (`101`) opens Left + Right; `JGE` (`011`) opens Center + Right; `JMP` (`111`) opens ALL three unconditionally!',
        stepByStep: [
          'Derive `pos`: `Or(a=zr, b=ng, out=zrOrNg); Not(in=zrOrNg, out=pos);`.',
          'Compute jump match: `jumpCond = (j1 & ng) | (j2 & zr) | (j3 & pos)`.',
          'Gate for C-instruction: `loadPC = i15 & jumpCond`.',
          'Wire to PC: `PC(in=Aout, load=loadPC, inc=true, reset=reset, out[0..14]=pc)`.',
        ],
      },
      keyTakeaways: [
        'Positive check: `pos = NOT(zr OR ng)` (NOT just `!ng`, because `0` also has `ng=0`!).',
        'Complete Jump Formula: `loadPC = i15 AND ((j1 AND ng) OR (j2 AND zr) OR (j3 AND pos))`.',
        '8 Jump Mnemonics (`j1 j2 j3`): `000` none, `001` `JGT`, `010` `JEQ`, `011` `JGE`, `100` `JLT`, `101` `JNE`, `110` `JLE`, `111` `JMP`.',
        'Signed Overflow Trap: Subtracting large positive minus negative (e.g., `32767 - (-1)`) wraps to negative (`-32768`), flipping `ng=1` and misleading `JLT`/`JGT` comparisons!',
      ],
      formulasOrSnippets: [
        {
          label: 'All 8 Hack Jump Codes & HDL Implementation',
          language: 'hdl',
          content:
`// j1 j2 j3 | Mnemonic | Condition     || j1 j2 j3 | Mnemonic | Condition
// ---------+----------+---------------++----------+----------+-----------
//  0  0  0 | (null)   | Never jump    ||  1  0  0 | JLT      | out <  0
//  0  0  1 | JGT      | out >  0      ||  1  0  1 | JNE      | out != 0
//  0  1  0 | JEQ      | out == 0      ||  1  1  0 | JLE      | out <= 0
//  0  1  1 | JGE      | out >= 0      ||  1  1  1 | JMP      | Always

Or(a=zr, b=ng, out=notpos);
Not(in=notpos, out=pos);
And(a=instruction[2], b=ng,  out=jlt); // j1
And(a=instruction[1], b=zr,  out=jeq); // j2
And(a=instruction[0], b=pos, out=jgt); // j3
Or(a=jlt, b=jeq, out=jle);
Or(a=jle, b=jgt, out=jumpRaw);
And(a=instruction[15], b=jumpRaw, out=loadPC);`,
        },
      ],
      workedExamples: [
        {
          title: 'Show Why `pos = ~ng` Alone Breaks `JGT`',
          problem: 'Suppose a student implements `pos = Not(ng)` instead of `Not(Or(zr, ng))`. What fails when `ALU out = 0` and the instruction is `D;JGT`?',
          steps: [
            'When `out = 0`: ALU sets `zr = 1` and `ng = 0`.',
            'Buggy formula computes `pos = Not(0) = 1` even though `0` is NOT `> 0`!',
            'Then `D;JGT` (`j3=1`) evaluates `j3 & pos = 1`, falsely jumping when `D == 0`!',
          ],
          finalAnswer: 'Zero is neither negative nor positive; omitting `zr` turns JGT into JGE.',
        },
      ],
      examTips40: [
        'Notes Tricky Question T3: Notice **`instruction[0]` is `j3` (`pos`), `instruction[1]` is `j2` (`zr`), `instruction[2]` is `j1` (`ng`)**! Reversing indices `[2]` vs `[0]` swaps `JLT` and `JGT`!',
        'If asked about comparing `x > y` safely against 16-bit overflow, note checking signs of `x` and `y` separately handles boundary cases like `+32767` vs `-1`.',
      ],
      commonTraps: [
        'Writing `pos = !ng` (forgetting `zr=1` means `0` is NOT positive!).',
        'Reversing bit indices `instruction[2]` (j1) and `instruction[0]` (j3).',
      ],
      selfCheck: [
        {
          id: '3-3-q1',
          prompt: 'Which 3-bit jump field `(j1, j2, j3)` represents `JNE`, `JLE`, and `JGE`?',
          answer: '`JNE = 101`, `JLE = 110`, `JGE = 011`.',
          reasoning: 'JNE jumps on <0 or >0 (j1=1,j3=1); JLE jumps on <0 or ==0 (j1=1,j2=1); JGE jumps on ==0 or >0 (j2=1,j3=1).',
          marks: 2,
        },
        {
          id: '3-3-q2',
          prompt: 'If `D = 32767` and `M = -1`, what happens when `D - M; JGT` runs in 16-bit Hack?',
          options: [
            'Does NOT jump because 32767 - (-1) overflows to -32768 (ng=1)',
            'Jumps because +32768 > 0',
            'CPU halts with an Overflow Exception',
            'ALU sets both zr=1 and ng=1',
          ],
          answer: 'Does NOT jump because 32767 - (-1) overflows to -32768 (ng=1)',
          reasoning: 'Hack has no overflow hardware trap; 2\'s complement wraps +32768 to 0x8000 (-32768), setting ng=1.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch3-fetch-execute-timing',
      chapterId: 3,
      code: '3.4',
      title: 'Fetch–Decode–Execute Cycle, Single-Cycle Timing & Program Tracing',
      estimatedMinutes: 20,
      syllabusTags: ['Fetch-Decode-Execute', 'AM=M+1 timing', 'Reset priority', 'Program tracing WE7/WE8'],
      sourceRefs: ['N2T_Unit3_CPU_Architecture_Notes.pdf (§6–§7, WE7, WE8, T5–T9)', 'Book Ch. 5'],
      simpleExplanation: {
        hook: 'If `AM = M + 1` BOTH reads `RAM[A]` AND changes `A` in the same instruction, doesn\'t it overwrite the wrong address?!',
        paragraphs: [
          'This is one of the coolest insights in Chapter 3! Every single instruction runs in **ONE clock cycle** following 4 logical steps:',
          '1) **Fetch:** `PC` addresses `ROM32K`, outputting `instruction`.',
          '2) **Decode:** Bit `i15` and `a, c1..c6, d1..d3, j1..j3` set up all Muxes and control wires.',
          '3) **Execute (Combinational during the cycle!):** ALU reads **OLD** `D`, **OLD** `A`, and `RAM[OLD A]`, computing `outM = M + 1` and putting **OLD** `A` on `addressM` (`writeM = 1`)!',
          '4) **Clock Edge (End of cycle):** ONLY NOW do `A`, `D`, `RAM[OLD A]`, and `PC` latch their new values simultaneously! Because `addressM` still held **OLD `A`** all the way up to the clock edge, `M + 1` gets written cleanly to **`RAM[OLD A]`**, and ONLY AFTER the edge does `A` become `M + 1`!',
          'Also check **Reset timing**: `reset=1` makes `PC -> 0` (priority `reset > load > inc`). Does `reset` clear `A`, `D`, or `RAM`? **NO!** Only `PC` resets to `0`—registers and RAM keep their prior values until overwritten by code!'
        ],
        analogyTitle: 'Synchronized Snapshot at the Whistle',
        analogyBody:
          'Imagine everyone holding their current scorecards (`OLD A`, `OLD D`, `RAM[OLD A]`) during the entire minute while the ALU calculates the next scores (`combinational`). Nobody drops their old scorecard until the referee blows the clock whistle—at that single instant, `RAM[OLD A]` writes to the old slot AND `A` flips to its new card!',
        stepByStep: [
          'Tracing rule for tricky dual-destinations like `AM = D + A`: Use **OLD** `A` for `addressM` (`M` destination) AND **OLD** `A` inside ALU `comp`, then write `ALU out` into BOTH `A` and `RAM[OLD A]` on the clock edge!',
          'Tracing rule for Jumps: `PC` checks `in=A_OLD` (NOT `ALU_out`) even if `A=D+1; JMP` runs—`PC` loads OLD `A`, while `A` updates to `D+1` simultaneously!',
          'Hack PC always wires `inc = true`: `reset` overrides `load`, and `load` overrides `inc`.',
        ],
      },
      keyTakeaways: [
        'In `AM=M+1` (or `AD=A+1`), `addressM` uses the **previous (start-of-cycle)** value of `A`; `A` updates simultaneously with `RAM` at the clock edge.',
        'Assertion `reset = 1` sets `PC = 0`, restarting execution at `ROM[0]`; it does NOT erase `A`, `D`, or `RAM`.',
        'Single-cycle execution = `CPI = 1`: every Hack instruction finishes in 1 clock cycle, so clock period must accommodate `ROM + Decode + RAM read + ALU + Jump logic`!',
      ],
      formulasOrSnippets: [
        {
          label: 'Worked Trace Pattern: Double Value at RAM[30] (Unit 3 WE7 & WE8)',
          language: 'asm',
          content:
`// ROM[0]: @30        -> A = 30, PC = 1
// ROM[1]: D=M        -> D = RAM[30] (e.g. 7), PC = 2
// ROM[2]: D=D+M      -> D = 7 + RAM[30] = 14, PC = 3
// ROM[3]: M=D        -> writeM=1, addressM=30, outM=14 -> RAM[30] = 14!

// Subtle Single-Cycle Trace (T9): Suppose A=5, RAM[5]=20, D=10.
// Instruction: AM=M+1
//   During cycle: addressM = 5 (OLD A!), ALU computes M+1 = 21, writeM = 1, loadA = 1
//   At clock edge: RAM[5] <- 21, AND A <- 21 simultaneously!`,
        },
      ],
      workedExamples: [
        {
          title: 'Full Cycle-by-Cycle State Trace (`PC, A, D, RAM[2], writeM`)',
          problem:
            'Trace `ROM[0]=@2`, `ROM[1]=D=M`, `ROM[2]=@5`, `ROM[3]=D=D+A`, `ROM[4]=@2`, `ROM[5]=M=D` starting with `RAM[2] = 10, PC = 0`.',
          steps: [
            '`Cycle 0 (ROM[0]=@2)`: `A <- 2`, `PC <- 1`, `writeM = 0`.',
            '`Cycle 1 (ROM[1]=D=M)`: `addressM=2`, `inM=10`, `D <- 10`, `PC <- 2`, `writeM=0`.',
            '`Cycle 2 (ROM[2]=@5)`: `A <- 5`, `PC <- 3`, `writeM=0`.',
            '`Cycle 3 (ROM[3]=D=D+A)`: `D <- 10 + 5 = 15`, `PC <- 4`, `writeM=0`.',
            '`Cycle 4 (ROM[4]=@2)`: `A <- 2`, `PC <- 5`, `writeM=0`.',
            '`Cycle 5 (ROM[5]=M=D)`: `addressM=2`, `outM=15`, `writeM=1` -> `RAM[2] <- 15`, `PC <- 6`.',
          ],
          finalAnswer: 'Final state: A = 2, D = 15, RAM[2] = 15, PC = 6',
        },
      ],
      examTips40: [
        'For any CPU trace table question, write column headers `Cycle | PC(curr) | Instr | A(next) | D(next) | writeM | addressM | outM | PC(next)` — never skip a column!',
        'Watch T6/T7 from Unit 3 Notes: Remember `@LOOP; 0;JMP` takes **2 cycles** (1 to load `A`, 1 to jump). And `reset=1` leaves `A, D, RAM` untouched!',
      ],
      commonTraps: [
        'Assuming `AM=M+1` writes to `RAM[M+1]` instead of `RAM[OLD A]`.',
        'Assuming `reset=1` clears `D=0` or wipes `RAM` to zeros (ONLY `PC` resets to `0`!).',
      ],
      selfCheck: [
        {
          id: '3-4-q1',
          prompt: 'Initially `A = 10`, `RAM[10] = 4`, `RAM[5] = 99`. What happens on `AM = M + 1`?',
          answer: '`addressM` stays `10` (old A) during the cycle, so `RAM[10]` becomes `5`, and `A` simultaneously updates to `5` at the clock edge. `RAM[5]` is untouched.',
          reasoning: 'Registers latch new values at the end of the cycle; combinational addressM reflects start-of-cycle A.',
          marks: 2,
        },
        {
          id: '3-4-q2',
          prompt: 'When `reset = 1` is asserted on the Hack CPU, what happens to registers `A`, `D`, `RAM`, and `PC`?',
          options: [
            'Only PC resets to 0; A, D, and RAM retain their prior values',
            'PC, A, and D all reset to 0',
            'PC and entire RAM16K reset to 0',
            'ALU sets zr=1 and ng=0',
          ],
          answer: 'Only PC resets to 0; A, D, and RAM retain their prior values',
          reasoning: 'Looking at CPU.hdl, `reset` wires strictly to the `PC` chip.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch3-control-building-pipelining',
      chapterId: 3,
      code: '3.5',
      title: 'Control Design (Hardwired vs Microprogrammed), CPU Verification, RISC/CISC & Pipelining',
      estimatedMinutes: 20,
      syllabusTags: ['Hardwired vs Microprogrammed', '5-layer CPU test & regression', 'RISC vs CISC', 'Time = IC×CPI×Cycle', '5-stage Pipelining & Hazards'],
      sourceRefs: ['N2T_Unit3_CPU_Architecture_Notes.pdf (§8–§11, WE9, WE10, P10–P12)'],
      missingNoteFlag:
        'Note: Syllabus mentions "Waveform inspection via open-source tools (GTKWave / ModelSim)" — exact GTKWave/ModelSim commands were not in the provided PDFs.',
      simpleExplanation: {
        hook: 'Why is the Hack control unit just a handful of `And`/`Or`/`Not` gates, while an x86 laptop CPU uses tiny internal microcode ROMs and 15+ pipeline stages?',
        paragraphs: [
          '**1. Hardwired vs Microprogrammed Control (§8):** Hack uses **Hardwired control**—fixed logic gates convert opcode bits straight into control wires in nanoseconds (fast, rigid, best for simple regular ISAs like Hack/RISC). Complex ISAs like **IBM System/360** or **x86** use **Microprogrammed control** (or a hybrid!), storing multi-step "micro-instructions" in a fast Control Store ROM so tricky variable-length instructions stay clean and even patchable via microcode updates!',
          '**2. Building & Testing CPU in Layers (§9):** Never build a whole CPU blindly! Build in 5 layers (`Decode -> ALU+A/D -> Write Logic -> PC/Jump -> Full Integration`) and run **regression tests** (baseline arithmetic `Add.tst`, conditional `Max.tst`, graphics/loops `Rect.tst`)—checking waveforms/pins at every change.',
          '**3. RISC vs CISC & Performance Formula (§10):** Execution time obeys **`CPU Time = IC × CPI × Clock Cycle Time`** (Instruction Count × Cycles Per Instruction × Cycle Period). CISC packs more work per instruction (smaller `IC`, higher `CPI`); RISC keeps simple fixed-length instructions (`CPI ≈ 1`, faster clock, easy pipelining)!',
          '**4. 5-Stage Pipelining & 3 Hazards (§11):** Instead of waiting for 1 instruction to finish all 5 steps (`IF -> ID -> EX -> MEM -> WB`) before starting the next, overlap them like washing/drying/folding laundry! Ideally speed multiplies up to `5×` (`Total time = (5 + N - 1) × stage_time`), EXCEPT for 3 **Hazards**: **Structural** (hardware conflict—e.g., 1 shared memory instead of Hack Harvard!), **Data** (next instruction needs ALU result before previous writes back—mitigated by **forwarding/bypassing** or stall), and **Control** (branch/jump doesn\'t know target yet—mitigated by **branch prediction** or flush!).'
        ],
        analogyTitle: 'Laundry Assembly Line (Notes §11)',
        analogyBody:
          'Non-pipelined: wash, dry, fold Load 1 completely before touching Load 2 (`4 loads × 3 steps = 12 steps`). Pipelined: as soon as Load 1 enters the dryer, Load 2 enters the washer! Ideal throughput jumps toward 1 finished load per stage (`(3 + 4 - 1) = 6 steps`)—unless two loads fight over 1 washer (**Structural hazard**) or Load 2 needs a shirt still drying (**Data hazard**)!',
        stepByStep: [
          'CPU Speed Formula: `Time = IC × CPI × CycleTime` (note `CycleTime = 1 / ClockFrequency`).',
          '5 Pipeline Stages: `IF` (Instruction Fetch) -> `ID` (Decode/Reg Read) -> `EX` (Execute/ALU) -> `MEM` (Memory Access) -> `WB` (Write Back).',
          'Pipelined Cycles Formula (ideal, k stages, N instructions): `Cycles = k + N - 1` (each taking 1 shorter stage clock!).',
          'Compare Pipeline Hazard Fixes: Structural -> duplicate resources (Harvard L1i/L1d); Data -> Forwarding/Bypassing + Stalls; Control -> Branch Prediction + Flushing.',
        ],
      },
      keyTakeaways: [
        'Hardwired Control: fast combinational gates, hard to modify -> RISC & Hack; Microprogrammed Control: microinstructions in ROM, flexible/patchable -> CISC & x86 hybrid.',
        '`Time = IC × CPI × (1 / f_clk)` — beware! Lowering `IC` alone does NOT speed up a CPU if `CPI` or `CycleTime` jumps disproportionately!',
        '5-stage ideal latency for `N` instructions: `(5 + N - 1) × T_stage` vs unpipelined `N × (5 × T_stage)`.',
        'Know all 3 Pipeline Hazards + 1 fix each: **Structural** (separate I/D memory), **Data** (forwarding/stalling), **Control** (branch prediction/flushing).',
      ],
      formulasOrSnippets: [
        {
          label: 'Performance & Pipelining Equations + Control Comparison (Notes §8–§11)',
          language: 'formula',
          content:
`CPU Execution Time     = IC × CPI × Clock_Cycle_Time   (or IC × CPI / Clock_Freq)
Ideal k-stage Pipeline = (k + N - 1) × T_stage         (Unpipelined = N × T_total)
Speedup (ideal large N)= T_unpipelined / T_stage       (approaches k = 5)

Hardwired Control     : Gates/Decoder | Very Fast  | Rigid       | RISC, Hack
Microprogrammed Ctrl  : Control ROM   | Slower/ROM | Patchable   | CISC, IBM 360, x86`,
        },
      ],
      workedExamples: [
        {
          title: 'RISC vs CISC Performance Calculation (WE9 Style)',
          problem:
            'Processor A runs a task in `IC = 1,000` instructions with `CPI = 2.0` at `1 GHz` (`Cycle = 1 ns`). Processor B (RISC) needs `IC = 1,400` instructions with `CPI = 1.1` at `1.5 GHz`. Which finishes faster?',
          steps: [
            'Processor A time: `1000 × 2.0 × 1 ns = 2000 ns` (`2.0 μs`).',
            'Processor B cycle time: `1 / (1.5 × 10^9) = 0.667 ns`.',
            'Processor B time: `1400 × 1.1 × (1 / 1.5 ns) = 1540 / 1.5 = 1026.7 ns` (`1.03 μs`).',
          ],
          finalAnswer: 'Processor B is nearly 2× faster (1026.7 ns vs 2000 ns) despite having 40% more instructions!',
        },
        {
          title: '5-Stage Pipeline Speedup for `N = 100` Instructions (WE10 Style)',
          problem:
            'Each stage takes `2 ns`. Unpipelined instruction time = `5 × 2 = 10 ns`. Compare 100 instructions unpipelined vs ideal 5-stage pipeline.',
          steps: [
            'Unpipelined: `100 × 10 ns = 1000 ns`.',
            'Pipelined: `(5 + 100 - 1) × 2 ns = 104 × 2 ns = 208 ns`.',
            'Speedup = `1000 / 208 ≈ 4.81×` (approaching 5× as N grows!).',
          ],
          finalAnswer: '208 ns vs 1000 ns (4.81× speedup)',
        },
      ],
      examTips40: [
        'For any RISC vs CISC comparison question, quote BOTH architectural traits (fixed vs variable length, Load/Store vs memory-operands) AND the `IC × CPI × CycleTime` trade-off!',
        'In pipelining numericals, NEVER forget the `+ (k - 1)` pipeline fill overhead (`5 + N - 1`, NOT `N`)!',
      ],
      commonTraps: [
        'Assuming fewer instructions (`IC`) automatically guarantees a faster CPU (ignoring `CPI` and `Clock Frequency`).',
        'Confusing Structural Hazards (shared hardware like single RAM port) with Data Hazards (RAW dependency between instructions).',
      ],
      selfCheck: [
        {
          id: '3-5-q1',
          prompt: 'How long does an ideal 5-stage pipeline (`T_stage = 3 ns`) take to execute 20 independent instructions?',
          answer: '72 ns (`(5 + 20 - 1) × 3 = 24 × 3 = 72 ns`, compared to 300 ns unpipelined).',
          reasoning: 'First instruction finishes at cycle 5; remaining 19 finish 1 per cycle -> 5 + 19 = 24 cycles.',
          marks: 2,
        },
        {
          id: '3-5-q2',
          prompt: 'Which hazard occurs when instruction `i+1` tries to read a register before instruction `i` writes its ALU result back, and how is it solved?',
          options: [
            'Data Hazard — solved by Forwarding (Bypassing) or stalling',
            'Structural Hazard — solved by Branch Prediction',
            'Control Hazard — solved by adding a second ALU',
            'Clock Skew — solved by increasing IC',
          ],
          answer: 'Data Hazard — solved by Forwarding (Bypassing) or stalling',
          reasoning: 'Read-After-Write (RAW) dependency is a Data Hazard; forwarding routes the EX output straight back to the next EX stage.',
          marks: 1,
        },
      ],
    },
  ],
};
