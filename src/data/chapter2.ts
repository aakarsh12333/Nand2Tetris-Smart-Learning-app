import { StudyChapter } from '../types/study';

export const CHAPTER_2: StudyChapter = {
  id: 2,
  unitLabel: 'Chapter 2 · Unit 2',
  title: 'Sequential Logic & Memory Hierarchy',
  bookMapping: 'Nand2Tetris Book Ch. 3 + Ch. 5 (Memory) + Unit 2 Sessions 13–22',
  hours: 12,
  courseOutcomes: 'CO1 & CO2 · Design sequential memory chips, counters, PC, and memory-mapped I/O',
  summary:
    'Combinational gates forget everything the instant inputs change. Chapter 2 introduces Time (the binary clock), Flip-Flops, feedback loops that remember bits forever, hierarchical RAM from 8 words to 16K words, the Program Counter (PC), Memory-Mapped Screen & Keyboard, SRAM/DRAM Cache hierarchy, and Sequential applications (Counters, Shift Registers, FSMs).',
  examFocusSummary:
    'High-yield 40/40 targets: Combinational vs Sequential table, SR Latch S=R=1 invalid trap, Gated D Latch vs Edge-triggered DFF (level vs edge), Bit.hdl Mux->DFF feedback wiring, RAM address-bit formulas & split (3/6/9/12/14 bits), PC priority reset > load > inc wiring order, Memory.hdl address[13..14] decoding, SRAM vs DRAM, and Moore vs Mealy FSM.',
  missingAlerts: [
    'Unit2_Session22.pdf states "Next: Session 23 – Finite State Machines", but Session 23 PDF is missing from Unit 2.zip. FSM basics & Moore/Mealy are covered from QuestionBank_Unit2.pdf and textbook fundamentals.',
    'Syllabus lists "16-bit RAM chips (8K & 16K variants)", while Unit2_Session18.pdf & N2T HDL Unit 1 and 2.pdf specify RAM8, RAM64, RAM512, RAM4K, and RAM16K (and Screen is the 8K chip). Both are explained in Topic 2.5.',
  ],
  topics: [
    {
      id: 'ch2-comb-vs-seq',
      chapterId: 2,
      code: '2.1',
      title: 'Combinational vs Sequential Logic, State & Clocking Model',
      estimatedMinutes: 14,
      syllabusTags: ['Combinational vs Sequential', 'Discrete clock ticks', 'Tick-Tock cycle', 'Feedback & data race'],
      sourceRefs: ['Unit2_Session13.pdf', 'Unit2_Session14.pdf', 'QuestionBank_Unit2.pdf', 'Book Ch. 3'],
      simpleExplanation: {
        hook: 'Why couldn\'t an Adder or ALU ever remember yesterday\'s score or run a loop?',
        paragraphs: [
          'Every chip in Chapter 1 was **combinational**: output depends ONLY on the inputs sitting on the pins RIGHT NOW (`out(t) = f(in(t))`). Change an input, and the old output vanishes forever. If you wire a combinational output directly back into its own input without waiting (`Not(in=out, out=out)`), voltage oscillates uncontrollably—a **data race**!',
          'Computers need **time** and **memory (state)**. A **sequential circuit** makes outputs depend on both current inputs AND stored previous state (`out(t) = f(in(t-1), state(t-1))`). How does hardware prevent chaotic race conditions while allowing feedback? A shared master heartbeat called the **Clock**!',
          'In Nand2Tetris, time is sliced into discrete cycles (`t = 0, 1, 2...`), each having a **Tick** (rising edge, when inputs stabilize) and a **Tock** (falling edge, end of cycle). Between clock edges, combinational paths settle cleanly; only at the clock edge does a Flip-Flop snap a new value into memory.'
        ],
        analogyTitle: 'Stop-Motion Camera vs Live Mirror',
        analogyBody:
          'A combinational gate is a mirror: step away and your reflection disappears immediately. A sequential chip with a clock is a camera shooting frame-by-frame (`tick -> tock`): everyone freezes during the shutter click so there is zero motion blur (no race conditions), and the photo stays saved until the next frame.',
        stepByStep: [
          'Combinational function: `out(t) = f(in(t))` — zero state, instant response (limited only by gate propagation delay `t_pd`).',
          'Sequential function (unit delay): `out(t) = f(in(t - 1))` — clock edge separates "what I output now" from "what I absorb for next cycle".',
          'Why clock cycle length matters: Clock period MUST exceed the longest combinational delay (critical path) across the circuit, plus Flip-Flop setup time, so wires finish settling before the next edge!',
          'Hardware rule from Book Ch. 3: Every feedback cycle in a valid computer chip MUST pass through at least one clocked component (`DFF`).',
        ],
      },
      keyTakeaways: [
        'Combinational logic: no memory, no clock, `out(t) = f(in(t))`, acyclic wiring (e.g., Mux, Add16, ALU).',
        'Sequential logic: stores state, synchronized to a clock, `out(t) = f(in(t), state(t))` / `DFF`: `out(t) = in(t-1)` (e.g., Bit, Register, RAM, PC, Counter).',
        'The clock turns messy physical analog gate delays into clean, discrete digital steps ("tick" then "tock").',
        'Rule of feedback: Direct combinational feedback without a clocked DFF creates infinite oscillation / data races.',
      ],
      formulasOrSnippets: [
        {
          label: 'Combinational vs Sequential Quick Comparison (Exam 2M/5M Table)',
          language: 'table',
          content:
`Property       | Combinational Logic      | Sequential Logic
---------------+--------------------------+--------------------------------
Memory / State | None (stateless)         | Yes (stores state across cycles)
Output Depends | Current inputs only      | Current inputs + previous state
Clock Required | No                       | Yes (synchronized tick / edge)
Feedback Loops | Forbidden (causes races) | Allowed (via clocked DFFs)
Examples       | And, Mux, Add16, ALU     | DFF, Bit, Register, RAM8, PC`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace Clocked Sequential Output vs Combinational Output',
          problem:
            'A built-in `DFF` behaves as `out(t) = in(t-1)`. Suppose `in` is `0` at `t=0`, `1` at `t=1`, `0` at `t=2`, `1` at `t=3`. What is `out` at `t = 1, 2, 3, 4`?',
          steps: [
            '`t = 1`: DFF outputs whatever `in` was at `t = 0` -> `out(1) = 0`.',
            '`t = 2`: DFF outputs `in(1)` -> `out(2) = 1`.',
            '`t = 3`: DFF outputs `in(2)` -> `out(3) = 0`.',
            '`t = 4`: DFF outputs `in(3)` -> `out(4) = 1`.',
          ],
          finalAnswer: 'out = 0, 1, 0, 1 (shifted right by exactly 1 clock cycle)',
        },
      ],
      examTips40: [
        'For "Why do sequential circuits need a clock?", mention ALL THREE: (1) synchronizes state updates across the whole chip, (2) eliminates race conditions/glitches while combinational paths settle, (3) prevents uncontrolled feedback oscillation.',
        'In `.tst` files, remember `eval` tests combinational chips immediately, whereas sequential chips require `tick, output; tock, output;` (one full clock cycle) for the stored value to appear cleanly!',
      ],
      commonTraps: [
        'Expecting a DFF-based chip output to change immediately on `tick` before `tock` or confusing `eval` with `tick; tock;`.',
        'Forgetting why minimum clock period is bounded by the longest critical combinational path delay.',
      ],
      selfCheck: [
        {
          id: '2-1-q1',
          prompt: 'How does the mathematical behavior of a clocked DFF differ from a combinational gate like NOT?',
          answer: 'A combinational gate satisfies `out(t) = f(in(t))` (immediate), whereas a DFF satisfies `out(t) = in(t-1)` (one-cycle delay).',
          reasoning: 'By delaying feedback by one discrete clock period, inputs and outputs are cleanly decoupled in time.',
          marks: 2,
        },
        {
          id: '2-1-q2',
          prompt: 'What happens if you wire a combinational gate output straight back to its own input without a DFF (e.g., `Not(in=w, out=w)`)?',
          options: [
            'Oscillation / unstable race condition',
            'It safely stores 1 bit forever',
            'It acts like a synchronous counter',
            'It reduces power consumption',
          ],
          answer: 'Oscillation / unstable race condition',
          reasoning: 'If w=0, NOT forces w=1; once w=1, NOT forces w=0—endless oscillation with no clock synchronization.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch2-latches-dff',
      chapterId: 2,
      code: '2.2',
      title: 'From SR Latch & Gated D Latch to Edge-Triggered DFF',
      estimatedMinutes: 16,
      syllabusTags: ['SR Latch', 'Forbidden S=R=1', 'Gated D Latch', 'Edge-triggered DFF', 'Master-Slave'],
      sourceRefs: ['Unit2_Session14.pdf', 'QuestionBank_Unit2.pdf', 'Book Ch. 3'],
      simpleExplanation: {
        hook: 'How do two ordinary NOR/NAND gates remember a single bit without a battery inside the gate?',
        paragraphs: [
          'Cross-couple two NOR gates so each gate\'s output feeds the other gate\'s input: you just invented the **SR Latch** (`S` = Set to 1, `R` = Reset to 0)! When `S=0, R=0`, the two gates reinforce each other indefinitely—HOLDING the stored bit `Q`! Problem: if someone asserts `S=1` and `R=1` simultaneously, BOTH outputs collapse to `0` (`Q = Q\' = 0`), violating `Q != Q\'`, and releasing both to `0` creates an unpredictable race!',
          'How do we cure the illegal `S=R=1` state? Feed `D` into `S` and `NOT(D)` into `R`, guarded by an Enable/Clock input `CLK` -> that\'s the **Gated D Latch**. It never hits `S=R=1`, and remembers when `CLK=0`. Problem #2: while `CLK=1` (level-sensitive), the latch is *transparent*—any glitch on `D` leaks right through to `Q`!',
          'Solution: the **Edge-Triggered D Flip-Flop (DFF)** (built conceptually from two D latches in a Master–Slave pair on opposite clock phases!). Instead of staying open the whole time `CLK=1`, a DFF snapshots `D` ONLY at the tiny instant of the **rising/falling clock edge**, keeping `Q` rock-solid the entire rest of the cycle.'
        ],
        analogyTitle: 'Window Curtain vs Camera Shutter',
        analogyBody:
          'A Gated D Latch (`CLK=1`) is an open window: while the clock is HIGH, changes outside flow straight into the room (transparency glitch!). An Edge-Triggered DFF is a fast camera shutter: it opens for an instant ONLY on the clock edge, ignoring everything before and after.',
        stepByStep: [
          'NOR SR Latch states: `(S=0,R=0)` -> Hold Q; `(S=1,R=0)` -> Set Q=1; `(S=0,R=1)` -> Reset Q=0; `(S=1,R=1)` -> FORBIDDEN (`Q=Q\'=0`, unpredictable next Hold!).',
          'Gated D Latch: `CLK=0` -> Hold `Q`; `CLK=1` -> `Q = D` continuously (level-sensitive / transparent).',
          'Edge-Triggered DFF (Primitive in Nand2Tetris): At clock edge, `Q_next = D`; between clock edges, `Q` stays completely frozen (`out(t) = in(t-1)`).',
          'Important Timing Definitions: **Setup time (`t_su`)** = how long `D` must stay stable BEFORE the clock edge; **Hold time (`t_h`)** = how long `D` must stay stable AFTER the clock edge.',
        ],
      },
      keyTakeaways: [
        'SR Latch invalid state (`S=1, R=1`) breaks `Q = NOT(Q\')` and leads to metastability/oscillation when returning to `0, 0`.',
        'D Latch removes the invalid state (`R = ~S`), but remains level-sensitive (transparent when `CLK=1`).',
        'Edge-triggered DFF solves transparency—samples ONLY on the clock transition (rising edge), making feedback loops safe in registers and CPUs.',
        'In Nand2Tetris HDL, `DFF(in=..., out=...)` is a **primitive built-in** chip—just like `Nand` was in Unit 1!',
      ],
      formulasOrSnippets: [
        {
          label: 'SR Latch -> D Latch -> Edge-Triggered DFF Characteristic Table',
          language: 'table',
          content:
`--- NOR SR Latch ---             --- Gated D Latch ---         --- Rising-Edge DFF ---
S  R | Q_next | State            CLK D | Q_next                CLK  D | Q_next
-----+--------+----------        ------+-----------------      -------+-------
0  0 | Q_prev | Hold             0   X | Q_prev (Hold)          ↑   0 | 0
0  1 | 0      | Reset            1   0 | 0 (Transparent)        ↑   1 | 1
1  0 | 1      | Set              1   1 | 1 (Transparent)       0/1  X | Q_prev (Locked)
1  1 | 0 (Inv)| FORBIDDEN`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace D Latch vs Edge-Triggered DFF on a Noisy Input',
          problem:
            'While `CLK` stays HIGH (`1`), input `D` starts at `0`, spikes briefly to `1`, and drops back to `0` before the next clock edge. Compare what a Gated D Latch outputs vs a Rising-Edge DFF.',
          steps: [
            'Gated D Latch (`CLK=1` level-sensitive): `Q` follows `D` transparently! It turns `0 -> 1 -> 0` mid-cycle, forwarding the spike downstream.',
            'Rising-Edge DFF: sampled `D=0` strictly at the rising edge of `CLK`. While `CLK=1`, `Q` ignores `D` completely and holds `0` glitch-free.',
          ],
          finalAnswer: 'D Latch leaks the mid-cycle spike; Edge-Triggered DFF completely blocks it.',
        },
      ],
      examTips40: [
        'Long-answer 5M/8M favorite from `QuestionBank_Unit2.pdf`: "Explain the evolution SR Latch -> Gated D Latch -> Edge-triggered DFF, highlighting what limitation each step solves." Structure around the 2 fixes: (1) S=R=1 eliminated by D, (2) level transparency eliminated by edge triggering!',
        'Always mention `DFF` is primitive in Nand2Tetris (`IN in; OUT out;`) so you don\'t try implementing `DFF` with NANDs in N2T `.hdl` tests (even though physically it uses ~26 NANDs / Master-Slave latches).',
      ],
      commonTraps: [
        'Thinking a DFF updates continuously whenever `CLK=1` (that is a *Latch*, not a Flip-Flop!).',
        'Saying `S=1, R=1` in an SR latch simply outputs "Hold" or "Error" without noting both NOR outputs drop to 0 (`Q = Q\' = 0`) and race when released.',
      ],
      selfCheck: [
        {
          id: '2-2-q1',
          prompt: 'What problem does a Gated D Latch still suffer from that an Edge-Triggered DFF fixes?',
          answer: 'Level-sensitivity (transparency): while CLK=1, changes/glitches on D pass straight through to Q, risking races in feedback loops. An Edge-Triggered DFF updates Q only at the exact clock edge.',
          reasoning: 'Master-slave or pulse-triggered stages isolate input from output except at the clock edge.',
          marks: 2,
        },
        {
          id: '2-2-q2',
          prompt: 'In an active-high NOR SR Latch, what happens if S=1 and R=1?',
          options: [
            'Forbidden/Invalid state where both Q and Q\' become 0 (and race if released together)',
            'Q becomes 1 and Q\' becomes 0',
            'The latch toggles Q to !Q',
            'It safely holds the previous bit',
          ],
          answer: 'Forbidden/Invalid state where both Q and Q\' become 0 (and race if released together)',
          reasoning: 'With either input=1, both NOR gates force 0 output, violating Q\' = ~Q.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch2-bit-register',
      chapterId: 2,
      code: '2.3',
      title: '1-bit Register (`Bit`) & 16-bit `Register` Design',
      estimatedMinutes: 15,
      syllabusTags: ['Bit.hdl', 'Mux-DFF feedback', '16-bit Register', 'Fan-out & load control'],
      sourceRefs: ['Unit2_Session15.pdf', 'N2T HDL Unit 1 and 2.pdf', 'QuestionBank_Unit2.pdf', 'Book Ch. 3'],
      simpleExplanation: {
        hook: 'A raw DFF overwrites itself on EVERY clock tick! How do we tell a chip: "Remember your old value until I specifically pull `load = 1`"?',
        paragraphs: [
          'Suppose you try turning off the clock wire to a DFF using `And(in=clk, ...)`—engineers call that **clock gating**, and in basic synchronous design it causes messy clock skew! Instead, there is an ultra-clean trick: keep the DFF running every single tick, and put a **Mux** right in front of it.',
          'Loop the DFF\'s output `out` back into the `a` (`sel=0`) input of the Mux, and wire the external `in` to the `b` (`sel=1`) input, with `sel = load`! If `load = 0`, the Mux feeds the DFF\'s OWN remembered value right back into the DFF, refreshing the memory indefinitely! If `load = 1`, the Mux lets the brand-new `in` enter the DFF on the next tick.',
          'Now how do you store a 16-bit number (like a variable or CPU register)? Simply place 16 `Bit` chips side-by-side (`Bit(in=in[0], load=load, out=out[0]); ... Bit(in=in[15], load=load, out=out[15]);`), all sharing the single `load` wire!'
        ],
        analogyTitle: 'Sticky Whiteboard with a Shield',
        analogyBody:
          'Imagine an automatic camera taking a photo of a monitor every second (`DFF`). If `load = 0`, the monitor displays its *own* previous photo back to the camera (`Mux` selects feedback `out`), so the picture stays unchanged forever. Flip `load = 1`, and the monitor briefly shows your new input so the next snapshot replaces it.',
        stepByStep: [
          'Formula for `Bit`: `if load(t-1) then out(t) = in(t-1) else out(t) = out(t-1)`.',
          'Wiring `Bit.hdl`: `Mux(a=dffout, b=in, sel=load, out=muxout); DFF(in=muxout, out=dffout, out=out);`.',
          'Notice the double output on `DFF`: `out=dffout, out=out` lets us BOTH feed the value back into the `Mux` AND expose it on the chip\'s external `out` pin!',
          'Scaling to `Register`: 16 parallel `Bit` chips; `in[16]`, `load` (shared 1-bit pin), `out[16]`.',
        ],
      },
      keyTakeaways: [
        'NEVER put a switch on the clock wire; put a `Mux` on the `DFF` data input (`a = feedback, b = new_in, sel = load`).',
        'A `Bit` holds data across unlimited cycles when `load = 0` and captures `in` on the next clock cycle when `load = 1`.',
        '16-bit `Register` = 16 `Bit` chips sharing one `load` signal, operating in parallel.',
      ],
      formulasOrSnippets: [
        {
          label: 'Official Bit.hdl & Register.hdl (N2T HDL Unit 1 and 2.pdf)',
          language: 'hdl',
          content:
`CHIP Bit {
    IN in, load; OUT out;
    PARTS:
    Mux(a=dffout, b=in, sel=load, out=muxout);
    DFF(in=muxout, out=dffout, out=out);
}

CHIP Register {
    IN in[16], load; OUT out[16];
    PARTS:
    Bit(in=in[0],  load=load, out=out[0]);
    Bit(in=in[1],  load=load, out=out[1]);
    // ... repeat for indices 2..14 ...
    Bit(in=in[15], load=load, out=out[15]);
}`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace `Bit` Waveform Across `tick/tock` Cycles',
          problem: 'Initially `out = 0`. Cycle 1: `in=1, load=0`. Cycle 2: `in=1, load=1`. Cycle 3: `in=0, load=0`. Cycle 4: `in=0, load=1`. Find `out` after each cycle.',
          steps: [
            'Cycle 1 (`load=0`): Mux picks `dffout` (0), so `out` stays `0` despite `in=1`.',
            'Cycle 2 (`load=1`): Mux picks `in` (1), so on clock tick->tock `out` becomes `1`.',
            'Cycle 3 (`load=0`): Mux picks `dffout` (1), so `out` holds `1` even though `in=0`.',
            'Cycle 4 (`load=1`): Mux picks `in` (0), so `out` updates to `0`.',
          ],
          finalAnswer: 'After Cycles 1..4: 0, 1, 1, 0',
        },
      ],
      examTips40: [
        'CHECK PIN ORDER IN `Bit.hdl`: `Mux(a=dffout, b=in, sel=load, out=muxout)` — `dffout` MUST go to `a` (`sel=0`) and `in` MUST go to `b` (`sel=1`)! Reversing them makes `load=0` overwrite memory and `load=1` freeze it!',
        'You MUST know why `DFF(in=muxout, out=dffout, out=out);` wires BOTH `out=dffout` and `out=out` — internal wires cannot be read directly from `OUT` pins in N2T HDL without declaring a separate internal output split.',
      ],
      commonTraps: [
        'Swapping `a` and `b` in `Mux(a=..., b=..., sel=load)` so `load=0` overwrites instead of holding.',
        'Wiring `in=out` directly into `Mux` (illegal in strict HDL parsers if reading an `OUT` pin inside `PARTS`) instead of splitting `out=dffout, out=out` on `DFF`.',
      ],
      selfCheck: [
        {
          id: '2-3-q1',
          prompt: 'Why do we place a `Mux` before a `DFF` in `Bit.hdl` instead of gating the clock input?',
          answer: 'Placing a Mux selects either the held feedback (`load=0`) or new input (`load=1`) cleanly while keeping every DFF driven by one global glitch-free clock (avoiding clock skew).',
          reasoning: 'Feedback + Mux preserves data indefinitely across ticks without breaking clock synchronization.',
          marks: 2,
        },
        {
          id: '2-3-q2',
          prompt: 'How many `DFF`s and `Mux` gates are inside one 16-bit `Register`?',
          options: ['16 DFFs and 16 Muxes', '16 DFFs and 1 Mux', '1 DFF and 16 Muxes', '8 DFFs and 8 Muxes'],
          answer: '16 DFFs and 16 Muxes',
          reasoning: 'A 16-bit Register contains 16 Bit chips, and each Bit chip has 1 Mux + 1 DFF.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch2-ram8',
      chapterId: 2,
      code: '2.4',
      title: 'Register File (`RAM8`) & Address Decoding (`DMux` + `Mux`)',
      estimatedMinutes: 15,
      syllabusTags: ['RAM8', 'Register file', 'Address decoding', 'DMux8Way + Mux8Way16'],
      sourceRefs: ['Unit2_Session16.pdf', 'N2T HDL Unit 1 and 2.pdf', 'Book Ch. 3'],
      simpleExplanation: {
        hook: 'If you pack 8 Registers together in one chip, how do you write to ONLY Register #5 without overwriting the other 7, and read ONLY Register #5 out of the single output port?',
        paragraphs: [
          'Notice a classic hardware pattern here—every RAM chip in history uses TWO symmetrical address routers sharing the same `address` wires:',
          '**1. Write Router (`DMux8Way`) on `load`:** Send `in[16]` to ALL 8 Registers in parallel! Wait—won\'t all 8 overwrite? NO, because we route the 1-bit `load` signal through a `DMux8Way(in=load, sel=address, a=l0, ..., h=l7)`. Only the selected register receives `load = 1`; the other 7 get `load = 0` and hold their data!',
          '**2. Read Router (`Mux8Way16`) on `out`:** All 8 Registers constantly broadcast their stored 16-bit outputs (`r0..r7`). A `Mux8Way16(a=r0, ..., h=r7, sel=address, out=out)` selects ONLY the addressed register to exit the chip!'
        ],
        analogyTitle: '8-Slot Hotel Mailbox with One Clerk',
        analogyBody:
          'To deliver a letter (`load=1`), all 8 boxes share the hallway data bus, but the clerk (`DMux8Way`) unlocks ONLY room `address`. To read mail, the clerk uses a selector switch (`Mux8Way16`) to inspect ONLY room `address`.',
        stepByStep: [
          '`RAM8` interface: `IN in[16], load, address[3]; OUT out[16];` (3 address bits because 2^3 = 8 registers).',
          'Write side: `DMux8Way(in=load, sel=address, a=load0, b=load1, ..., h=load7);`.',
          'Storage array: 8 × `Register(in=in, load=loadK, out=outK);` (`K = 0..7`).',
          'Read side: `Mux8Way16(a=out0, b=out1, ..., h=out7, sel=address, out=out);`.',
        ],
      },
      keyTakeaways: [
        'A Register File (`RAM8`) combines parallel storage (`Register` array) with a write decoder (`DMux8Way`) and a read multiplexer (`Mux8Way16`).',
        'IMPORTANT: Reading `out` in Hack RAM is **combinational** (immediate once `address` changes—does NOT require a clock edge!), whereas writing (`load=1`) takes effect on the next clock tick.',
        'All registers share the same `in[16]` bus; ONLY `load` is demultiplexed!',
      ],
      formulasOrSnippets: [
        {
          label: 'Official RAM8.hdl (Unit2_Session16 & N2T HDL Unit 1 and 2.pdf)',
          language: 'hdl',
          content:
`CHIP RAM8 {
    IN in[16], load, address[3];
    OUT out[16];
    PARTS:
    DMux8Way(in=load, sel=address, a=l0, b=l1, c=l2, d=l3, e=l4, f=l5, g=l6, h=l7);
    Register(in=in, load=l0, out=r0);
    Register(in=in, load=l1, out=r1);
    Register(in=in, load=l2, out=r2);
    Register(in=in, load=l3, out=r3);
    Register(in=in, load=l4, out=r4);
    Register(in=in, load=l5, out=r5);
    Register(in=in, load=l6, out=r6);
    Register(in=in, load=l7, out=r7);
    Mux8Way16(a=r0, b=r1, c=r2, d=r3, e=r4, f=r5, g=r6, h=r7, sel=address, out=out);
}`,
        },
      ],
      workedExamples: [
        {
          title: 'Write `99` to `address=5` (`101₂`) then Read `address=2` (`010₂`)',
          problem: 'Trace `l0..l7` and `out` when `in=99, load=1, address=101₂`, then next cycle `load=0, address=010₂`.',
          steps: [
            'Cycle 1 (`address=5, load=1`): `DMux8Way` sets `l5=1` and all other `l_i=0`. Only Register 5 captures `99` on the clock tick. `Mux8Way16` outputs `r5` (old value during cycle, `99` after tick/tock).',
            'Cycle 2 (`address=2, load=0`): `DMux8Way` sets ALL `l0..l7 = 0` (nothing is written). `Mux8Way16` immediately switches output to `r2` without waiting for another clock tick!',
          ],
          finalAnswer: 'Only Register 5 updated in Cycle 1; Register 2 read immediately in Cycle 2.',
        },
      ],
      examTips40: [
        'Examiners love asking: "Why is `DMux8Way` used on `load` instead of demultiplexing the 16-bit `in` bus?" Answer: `DMux8Way` routes a 1-bit `load` control signal cheaply, leaving unselected registers with `load=0` to hold data; routing 16-bit data wouldn\'t stop registers from latching 0s if `load` stayed 1!',
        'Mention that RAM reads are combinational (asynchronous with address change) while writes are clocked!',
      ],
      commonTraps: [
        'Trying to pass `in` through a 16-bit DMux instead of passing `load` through `DMux8Way`.',
        'Forgetting `address[3]` width (3 bits for 8 words).',
      ],
      selfCheck: [
        {
          id: '2-4-q1',
          prompt: 'In `RAM8`, when `load = 1` and `address = 011`, which `Register` gets `load = 1` and what happens to the other 7?',
          answer: 'Register 3 gets `load = 1` and updates to `in` on the clock tick; Registers 0–2 and 4–7 receive `load = 0` and hold their previous values.',
          reasoning: '011₂ = 3, which activates output `d` of DMux8Way.',
          marks: 2,
        },
        {
          id: '2-4-q2',
          prompt: 'Which two routing chips sit on the input control path and output data path of `RAM8`?',
          options: ['DMux8Way and Mux8Way16', 'Mux8Way16 and DMux8Way', 'DMux4Way and Mux4Way16', 'Or8Way and Add16'],
          answer: 'DMux8Way and Mux8Way16',
          reasoning: 'DMux8Way routes the 1-bit load signal to 1 of 8 registers; Mux8Way16 selects 1 of 8 16-bit register outputs.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch2-hierarchical-ram',
      chapterId: 2,
      code: '2.5',
      title: 'Hierarchical RAM (`RAM64`–`RAM16K`), Address Splitting & Latency',
      estimatedMinutes: 18,
      syllabusTags: ['RAM64/512/4K/16K', '8K variant note', 'Address splitting', 'Random Access O(1) latency'],
      sourceRefs: ['Unit2_Session17.pdf', 'Unit2_Session18.pdf', 'N2T HDL Unit 1 and 2.pdf', 'Syllabus'],
      missingNoteFlag:
        'Syllabus mentions "16-bit RAM chips (8K & 16K variants)", whereas Unit2_Session18.pdf & Book Ch. 3 build RAM8 -> RAM64 -> RAM512 -> RAM4K -> RAM16K (and Screen in Ch. 5 is an 8K 16-bit chip). See how an 8K RAM chip can also be built cleanly below.',
      simpleExplanation: {
        hook: 'Can you wire 16,384 Registers to one giant 16,384-way Mux? Why do engineers stack RAM in recursive 8-part layers instead?',
        paragraphs: [
          'A single giant 16,384-way Mux would have absurd fan-in and wiring mess! Instead, Nand2Tetris builds big RAM hierarchically like postal addresses: Country -> State -> Street -> House!',
          'Each step multiplies capacity by 8 (or 4 for 16K): **8 × `RAM8` = `RAM64`** (6 address bits = 3 upper + 3 lower). **8 × `RAM64` = `RAM512`** (9 bits). **8 × `RAM512` = `RAM4K`** (12 bits). Finally, **4 × `RAM4K` = `RAM16K`** (14 bits: 2 upper bits with `DMux4Way` + `Mux4Way16`, and 12 lower bits!).',
          'And what about "Random Access"? Whether you read `RAM16K[0]` or `RAM16K[16383]`, the electrical signal passes through the exact same tree depth (`DMux`/`Mux` layers)—constant `O(1)` access time regardless of address!'
        ],
        analogyTitle: 'Apartment Building Addressing (`Building 3, Floor 5, Apt 2`)',
        analogyBody:
          'In `RAM64` (`address[0..5]`), the upper 3 bits (`address[3..5]`) pick WHICH `RAM8` floor you walk into (`DMux8Way` / `Mux8Way16`), and the lower 3 bits (`address[0..2]`) travel inside all `RAM8` chips to pick WHICH room (`Register`) on that floor.',
        stepByStep: [
          'Golden Formula: Number of address bits `k = log2(Capacity in words)`. So Capacity `N = 2^k` registers.',
          'Complete N2T RAM Ladder: `RAM8` (`2^3`, `address[3]`) -> `RAM64` (`2^6`, `address[6]`) -> `RAM512` (`2^9`, `address[9]`) -> `RAM4K` (`2^12`, `address[12]`) -> `RAM16K` (`2^14`, `address[14]`).',
          'Address Splitting Rule: Upper bits (`sel=address[3..5]`, `[6..8]`, `[9..11]`, `[12..13]`) feed the outer `DMux`/`Mux`; lower bits feed the inner RAM sub-chips!',
          '8K Variant Note (if asked on exam): `8K = 8192 = 2^13` words -> `address[13]`, built from **2 × `RAM4K`** using `DMux(sel=address[12])` + `Mux16(sel=address[12])` and `address[0..11]` inside both `RAM4K`s!',
        ],
      },
      keyTakeaways: [
        'Total capacity formula: `Words = 2^k`, Total bits = `Words × 16`. (`RAM16K` = `16,384 × 16 = 262,144` bits = `32 KB`).',
        '`RAM8` uses 3 bits; `RAM64` uses 6 (`3+3`); `RAM512` uses 9 (`3+6`); `RAM4K` uses 12 (`3+9`); `RAM16K` uses **14** (`2+12`, with `DMux4Way` & `Mux4Way16`!).',
        'Hardware simulator Note (Book Ch. 3): Built-in Java RAM chips are used in practice for simulation speed, though HDL matches bit-for-bit.',
        'True Random Access Memory = constant access latency `O(1)` independent of which address is chosen (unlike sequential tape).',
      ],
      formulasOrSnippets: [
        {
          label: 'RAM Address Width Table & RAM64 / RAM16K / 8K HDL Patterns',
          language: 'hdl',
          content:
`// Capacity -> Address Bits -> Outer Router -> Inner Sub-chips
// RAM8   : 2^3  = 8      -> addr[3]  -> DMux8Way/Mux8Way16 -> 8 × Register
// RAM64  : 2^6  = 64     -> addr[6]  -> DMux8Way(addr[3..5]) -> 8 × RAM8(addr[0..2])
// RAM512 : 2^9  = 512    -> addr[9]  -> DMux8Way(addr[6..8]) -> 8 × RAM64(addr[0..5])
// RAM4K  : 2^12 = 4096   -> addr[12] -> DMux8Way(addr[9..11]) -> 8 × RAM512(addr[0..8])
// (RAM8K): 2^13 = 8192   -> addr[13] -> DMux/Mux16(addr[12])   -> 2 × RAM4K(addr[0..11])
// RAM16K : 2^14 = 16384  -> addr[14] -> DMux4Way(addr[12..13]) -> 4 × RAM4K(addr[0..11])

CHIP RAM16K {
    IN in[16], load, address[14]; OUT out[16];
    PARTS:
    DMux4Way(in=load, sel=address[12..13], a=l0, b=l1, c=l2, d=l3);
    RAM4K(in=in, load=l0, address=address[0..11], out=o0);
    RAM4K(in=in, load=l1, address=address[0..11], out=o1);
    RAM4K(in=in, load=l2, address=address[0..11], out=o2);
    RAM4K(in=in, load=l3, address=address[0..11], out=o3);
    Mux4Way16(a=o0, b=o1, c=o2, d=o3, sel=address[12..13], out=out);
}`,
        },
      ],
      workedExamples: [
        {
          title: 'Locate `address = 25` (`011001₂`) inside `RAM64`',
          problem: 'In `RAM64`, which `RAM8` block and which `Register` inside it hold `address = 25`?',
          steps: [
            'Convert 25 to 6-bit binary: `25 = 16 + 8 + 1 = 011 001₂`.',
            'Upper 3 bits `address[3..5] = 011₂ = 3` -> `DMux8Way` and `Mux8Way16` select **RAM8 block #3**.',
            'Lower 3 bits `address[0..2] = 001₂ = 1` -> inside RAM8 #3, select **Register #1**.',
            'Check: `3 × 8 + 1 = 25`!',
          ],
          finalAnswer: 'RAM8 block #3, Register #1',
        },
      ],
      examTips40: [
        'EXAM TRAP ON `RAM16K`: It uses **4** `RAM4K` chips (NOT 8!) and **14** address bits (`address[12..13]` for `DMux4Way`/`Mux4Way16`, `address[0..11]` for each `RAM4K`)!',
        'If asked to design an **8K × 16-bit RAM** (from your syllabus wording), calmly explain `8K = 8192 = 2^13` words (`address[13]`), built with 2 `RAM4K` chips + `DMux(sel=address[12])` + `Mux16(sel=address[12])` — AND mention Hack uses `RAM16K` for main memory and `Screen` for the 8K display buffer!',
      ],
      commonTraps: [
        'Writing `DMux8Way` inside `RAM16K` or passing `address[0..13]` into `RAM4K` (which only accepts 12 bits).',
        'Getting the address slice backwards (putting LSB bits on the outer DMux instead of MSB bits—wait: mathematically either partitioning works in isolation, but standard convention is ALWAYS MSB outer, LSB inner so addresses map contiguously in blocks!).',
      ],
      selfCheck: [
        {
          id: '2-5-q1',
          prompt: 'How many bits are needed for `address` in `RAM512`, `RAM4K`, and `RAM16K`?',
          answer: 'RAM512: 9 bits; RAM4K: 12 bits; RAM16K: 14 bits.',
          reasoning: '512 = 2^9, 4096 = 2^12, 16384 = 2^14.',
          marks: 2,
        },
        {
          id: '2-5-q2',
          prompt: 'Inside `RAM64`, if `address = 101010₂` (42), which upper 3 bits select the `RAM8` sub-chip?',
          options: ['101₂ (RAM8 #5)', '010₂ (RAM8 #2)', '110₂ (RAM8 #6)', '001₂ (RAM8 #1)'],
          answer: '101₂ (RAM8 #5)',
          reasoning: 'address[3..5] = 101₂ = 5, and address[0..2] = 010₂ = 2 (5*8 + 2 = 42).',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch2-program-counter',
      chapterId: 2,
      code: '2.6',
      title: 'Program Counter (`PC`) & Control Priority (`reset > load > inc`)',
      estimatedMinutes: 16,
      syllabusTags: ['Program Counter', 'reset > load > inc', 'PC.hdl', 'Control ordering'],
      sourceRefs: ['Unit2_Session19.pdf', 'N2T HDL Unit 1 and 2.pdf', 'QuestionBank_Unit2.pdf', 'Book Ch. 3'],
      simpleExplanation: {
        hook: 'How does a CPU know whether to move to the next line (`PC + 1`), jump to a loop (`load A`), or reboot to line `0` (`reset`)?',
        paragraphs: [
          'The **Program Counter (PC)** is a smart 16-bit `Register` holding the ROM address of the instruction to fetch next. Usually it increments by 1 every clock tick (`out(t+1) = out(t) + 1`), marches forward through a program, occasionally jumps to a target address (`in`), or snaps back to `0` on reset.',
          'What happens if TWO control buttons (`inc=1` AND `reset=1`) are pressed in the exact same clock cycle? There MUST be a strict pecking order: **`reset > load > inc > hold`**!',
          'Here is the golden trick for building `PC.hdl`: wire the **lowest-priority** Mux FIRST (`inc`), feed its output into `load`\'s Mux, and put the **highest-priority** Mux (`reset`) LAST right before feeding the `Register`! Why? Because the LAST Mux in the chain gets the final say and overwrites everything behind it!'
        ],
        analogyTitle: 'Three Layers of Overwrite Stamps',
        analogyBody:
          'Imagine three stamps deciding what number goes into the Register: First you check "Increment?" (`inc`), then "Wait, did the boss say Jump (`load`)? Stamp over it!", and finally "Wait, Emergency Reboot (`reset`)? Stamp ZERO over everything!" Last stamp wins (`reset > load > inc`).',
        stepByStep: [
          'Priority Specification (Hack PC):',
          '1) If `reset(t) == 1` -> `out(t+1) = 0`.',
          '2) Else if `load(t) == 1` -> `out(t+1) = in(t)`.',
          '3) Else if `inc(t) == 1` -> `out(t+1) = out(t) + 1`.',
          '4) Else -> `out(t+1) = out(t)` (Hold).',
          'HDL Pipeline Order: `Register(out=regout)` -> `Inc16(in=regout, out=incout)` -> `Mux16(a=regout, b=incout, sel=inc)` -> `Mux16(..., b=in, sel=load)` -> `Mux16(..., b=false, sel=reset)` -> `Register(in=..., load=true, out=regout, out=out)`.',
        ],
      },
      keyTakeaways: [
        'Strict priority order: `reset > load > inc > hold` (memorize this!).',
        'In `PC.hdl`, the `Register` has `load=true` ALWAYS, because the three cascading `Mux16`s already output `regout` (Hold) when `reset=load=inc=0`!',
        'Highest-priority control (`reset`) MUST sit closest to the `Register` input (LAST Mux in the combinational chain).',
      ],
      formulasOrSnippets: [
        {
          label: 'Official PC.hdl (Unit2_Session19 & N2T HDL Unit 1 and 2.pdf)',
          language: 'hdl',
          content:
`CHIP PC {
    IN in[16], load, inc, reset;
    OUT out[16];
    PARTS:
    Inc16(in=regout, out=incout);
    Mux16(a=regout, b=incout, sel=inc, out=w1);      // Priority 3: inc (or hold)
    Mux16(a=w1, b=in, sel=load, out=w2);             // Priority 2: load overrides inc
    Mux16(a=w2, b=false, sel=reset, out=w3);         // Priority 1: reset overrides all!
    Register(in=w3, load=true, out=regout, out=out);
}`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace `PC` When Multiple Control Bits Are `1` Simultaneously',
          problem: 'Currently `PC out = 10`, `in = 250`. Compute `out` on the next clock tick for: (a) `reset=1, load=1, inc=1`; (b) `reset=0, load=1, inc=1`; (c) `reset=0, load=0, inc=1`; (d) `reset=0, load=0, inc=0`.',
          steps: [
            '(a) `reset=1` wins over `load` and `inc` -> `w3 = false = 0` -> `out = 0`.',
            '(b) `reset=0`, `load=1` wins over `inc` -> `w2 = in = 250` -> `w3 = 250` -> `out = 250`.',
            '(c) Only `inc=1` -> `w1 = 10 + 1 = 11` -> `out = 11`.',
            '(d) All control bits `0` -> `w1 = w2 = w3 = regout = 10` -> `out = 10` (Hold).',
          ],
          finalAnswer: '(a) 0, (b) 250, (c) 11, (d) 10',
        },
      ],
      examTips40: [
        'EXAM FAVORITE BUG QUESTION: "What happens if a student puts the `reset` Mux BEFORE the `load` Mux?" Answer: then `load=1` would falsely override `reset=1`! Remember: **order of Muxes goes lowest-to-highest priority from feedback to Register input (`inc -> load -> reset`)**.',
        'Always remember `Register(..., load=true, ...)` inside `PC.hdl` — if you put `load=load` instead of `load=true`, `inc` and `reset` will NEVER update the PC when `load=0`!',
      ],
      commonTraps: [
        'Setting `load=load` on the internal `Register` (breaks `inc` and `reset` when `load=0`!).',
        'Reversing the Mux cascade (`reset` first, `inc` last), which flips priority upside down (`inc > load > reset`).',
      ],
      selfCheck: [
        {
          id: '2-6-q1',
          prompt: 'If `PC` currently holds `45`, `in = 120`, and `reset = 0, load = 1, inc = 1`, what is `PC` after the next clock tick?',
          answer: '120 (because `load` has higher priority than `inc`).',
          reasoning: 'Priority is reset > load > inc. Since reset=0 and load=1, the jump target 120 overrides inc.',
          marks: 1,
        },
        {
          id: '2-6-q2',
          prompt: 'Why is `load=true` wired to the internal `Register` inside `PC.hdl`?',
          answer: 'Because the three Mux16s handle the hold case (`regout` feeds back when all three controls are 0), while `reset`, `load`, and `inc` must update the Register even when the `load` pin is 0.',
          reasoning: 'If Register used `load=load`, then `inc=1` or `reset=1` while `load=0` would fail to latch.',
          marks: 2,
        },
      ],
    },
    {
      id: 'ch2-mmio-memory',
      chapterId: 2,
      code: '2.7',
      title: 'Memory-Mapped I/O (`Screen`, `Keyboard`, `Memory` Chip)',
      estimatedMinutes: 16,
      syllabusTags: ['Memory-Mapped I/O', 'Memory.hdl', 'Screen 16384-24575', 'Keyboard 24576', 'address[13..14]'],
      sourceRefs: ['Unit2_Session20.pdf', 'QuestionBank_Unit2.pdf', 'Book Ch. 5'],
      simpleExplanation: {
        hook: 'The Hack CPU has NO `PRINT` or `READ_KEY` instruction! How on earth can it draw graphics or read your keyboard?',
        paragraphs: [
          '**Memory-Mapped I/O (MMIO)** is a genius unification trick: plug the Display (`Screen`) and `Keyboard` right into the CPU\'s ordinary memory address space! To the CPU, writing pixels onto the monitor feels *identical* to storing a number into RAM; reading a key feels *identical* to reading a number from RAM.',
          'Look at the Hack `Memory` address map (15-bit `address[0..14]`, total range `0` to `24576`):',
          '- **`0 .. 16,383` (`RAM16K`, 16K words):** `0x0000 .. 0x3FFF`. Notice `address[14]` is **`0`** here!',
          '- **`16,384 .. 24,575` (`Screen`, 8K = 8,192 words):** `0x4000 .. 0x5FFF`. Binary starts with `10...`, so `address[14]=1` and `address[13]=0`!',
          '- **`24,576` (`Keyboard`, 1 single 16-bit read-only register):** `0x6000`. Binary is `110 0000 0000 0000`, so `address[14]=1` and `address[13]=1`! (`> 24576` is invalid in Hack).'
        ],
        analogyTitle: 'Magic Post Office Boxes',
        analogyBody:
          'P.O. Boxes `0–16383` are normal storage lockers (`RAM16K`). Boxes `16384–24575` are wired to LED billboards (`Screen`)—drop `1111111111111111` (`-1`) into Box `16384` and 16 pixels on row 0 instantly turn black! Box `24576` (`Keyboard`) is a magic glass box: you can only peek inside to see which key ASCII code is pressed right now.',
        stepByStep: [
          'Why `address[13..14]` decodes everything cleanly: `16384 = 2^14` (`100 0000 0000 0000₂`), and `24576 = 16384 + 8192 = 2^14 + 2^13` (`110 0000 0000 0000₂`).',
          'So using 2 bits `address[13..14]` with `DMux4Way(in=load, sel=address[13..14])`:',
          '  - `00` (`a`) OR `01` (`b`) -> `RAM16K` (`Or(a=a, b=b, out=loadRAM)`), fed with `address[0..13]`.',
          '  - `10` (`c`) -> `Screen` (`loadScreen`), fed with `address[0..12]` (13 bits = 8K!).',
          '  - `11` (`d`) -> `Keyboard` (read-only built-in, no `load`, no `address`).',
          'On the read side: `Mux4Way16(a=ramOut, b=ramOut, c=scrOut, d=kbdOut, sel=address[13..14], out=out)`.',
        ],
      },
      keyTakeaways: [
        'Memory Map boundaries: `RAM16K` = `0..16383`; `Screen` = `16384..24575` (8K words, `256 rows × 512 cols / 16 bits`); `Keyboard` = `24576`.',
        'Bit `address[14] = 0` ALWAYS means Data RAM (`0..16383`); `address[14..13] = 10` means Screen; `11` means Keyboard.',
        'MMIO Advantage: Zero extra I/O opcodes or special buses needed in CPU hardware—standard `@SCREEN` / `@KBD` memory instructions drive all peripherals.',
      ],
      formulasOrSnippets: [
        {
          label: 'Hack Memory Map & Complete Memory.hdl (Unit2_Session20 & Book Ch. 5)',
          language: 'hdl',
          content:
`// Address Map:
// 0x0000 - 0x3FFF (    0 - 16383) : RAM16K   (14-bit addr[0..13], addr[14] == 0)
// 0x4000 - 0x5FFF (16384 - 24575) : Screen   (13-bit addr[0..12], addr[14..13] == 10)
// 0x6000          (        24576) : Keyboard (16-bit read-only,  addr[14..13] == 11)

CHIP Memory {
    IN in[16], load, address[15];
    OUT out[16];
    PARTS:
    DMux4Way(in=load, sel=address[13..14], a=lram1, b=lram2, c=lscr, d=lkbd);
    Or(a=lram1, b=lram2, out=lram);
    RAM16K(in=in, load=lram, address=address[0..13], out=ramOut);
    Screen(in=in, load=lscr, address=address[0..12], out=scrOut);
    Keyboard(out=kbdOut);
    Mux4Way16(a=ramOut, b=ramOut, c=scrOut, d=kbdOut, sel=address[13..14], out=out);
}`,
        },
      ],
      workedExamples: [
        {
          title: 'Decode `address = 20000` inside `Memory.hdl`',
          problem: 'Which device is accessed at decimal address `20000`, and what are `address[14..13]`?',
          steps: [
            'Check boundaries: `16384 <= 20000 <= 24575`, so it lies inside the **Screen** memory map!',
            'Verify bits: `20000 - 16384 = 3616 < 8192`, so bit 14 (`16384`) = `1`, bit 13 (`8192`) = `0`.',
            '`address[14..13] = 10₂` -> activates `c` (`lscr`) on `DMux4Way` and selects `scrOut` on `Mux4Way16`!',
          ],
          finalAnswer: 'Screen chip (word offset 3616 inside the 8K Screen buffer)',
        },
      ],
      examTips40: [
        'Guaranteed 5M/8M question: "Draw/write `Memory.hdl` and Hack\'s complete Memory Map." Don\'t forget `Or(a=lram1, b=lram2, out=lram)` because `RAM16K` occupies BOTH `00` and `01` quadrants of `address[13..14]`!',
        'Also note in `Mux4Way16`: wire `a=ramOut` AND `b=ramOut` for the exact same reason!',
      ],
      commonTraps: [
        'Passing `address[0..14]` directly into `RAM16K` (RAM16K only has 14 bits `0..13`) or `Screen` (`Screen` only has 13 bits `0..12`).',
        'Forgetting `Keyboard` has NO `in`, NO `load`, and NO `address` pin (`Keyboard(out=kbdOut);`).',
      ],
      selfCheck: [
        {
          id: '2-7-q1',
          prompt: 'Which bits of the 15-bit `address` determine whether `Memory.hdl` selects RAM16K, Screen, or Keyboard?',
          answer: '`address[13..14]` (specifically: `00` or `01` = RAM16K; `10` = Screen; `11` = Keyboard).',
          reasoning: '16384 = 2^14 and 24576 = 2^14 + 2^13.',
          marks: 2,
        },
        {
          id: '2-7-q2',
          prompt: 'What decimal address range corresponds to the Hack `Screen` memory map?',
          options: ['16384 to 24575', '0 to 16383', '16384 to 24576', '8192 to 16383'],
          answer: '16384 to 24575',
          reasoning: 'Screen starts at 16384 and holds 8K (8192) 16-bit words: 16384 + 8192 - 1 = 24575. 24576 is Keyboard.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch2-memory-hierarchy',
      chapterId: 2,
      code: '2.8',
      title: 'Memory Hierarchy: SRAM vs DRAM, L1–L3 Cache & Locality',
      estimatedMinutes: 15,
      syllabusTags: ['SRAM vs DRAM', '6T vs 1T1C', 'Cache L1/L2/L3', 'Temporal & Spatial Locality'],
      sourceRefs: ['Unit2_Session21.pdf', 'QuestionBank_Unit2.pdf'],
      simpleExplanation: {
        hook: 'If Registers are blindingly fast, why don\'t laptops just buy 32 GB of SRAM instead of mixing L1/L2/L3 Cache, DRAM, and SSDs?',
        paragraphs: [
          'Because of an unavoidable hardware trade-off between **Speed, Size, and Cost**:',
          '- **SRAM (Static RAM)** uses **6 transistors per bit (6T flip-flop)**. It needs NO refresh, responds in ~1–5 ns, and builds CPU **Caches (L1/L2/L3)**—but 6 transistors per bit is huge and expensive.',
          '- **DRAM (Dynamic RAM)** uses only **1 transistor + 1 tiny capacitor per bit (1T1C)**. It is ultra-dense and cheap (your 16 GB main memory!), BUT capacitors slowly leak charge, so DRAM MUST be **refreshed every few milliseconds** and is much slower (~50–100 ns).',
          'Why does a tiny 64 KB L1 Cache make a 16 GB system feel fast? Because programs obey the **Principle of Locality**! (1) **Temporal Locality**: if you read `sum` or run a `LOOP` right now, you\'ll probably reuse it milliseconds later. (2) **Spatial Locality**: if you read `arr[0]`, you\'ll probably read `arr[1], arr[2]...` next (so Cache fetches an entire contiguous **cache line** at once!).'
        ],
        analogyTitle: 'Desk vs Shelf vs Warehouse',
        analogyBody:
          'CPU Registers = items literally in your hands. L1/L2/L3 SRAM Cache = sticky notes right on your desk. Main DRAM = filing cabinet across the room. SSD/Disk = warehouse downtown. Locality means keeping today\'s active files on your desk so you rarely walk to the cabinet!',
        stepByStep: [
          'Speed & Size Pyramid (Top -> Bottom): Registers (<1 ns, bytes) -> L1 Cache (~1 ns, KB) -> L2/L3 Cache (ns, MB) -> Main DRAM (~50–100 ns, GB) -> SSD/HDD (μs–ms, TB).',
          'Temporal Locality = reuse the SAME memory address soon (loops, counters, stack variables).',
          'Spatial Locality = access NEARBY memory addresses soon (arrays, sequential instructions).',
          'Cache Hit vs Cache Miss: Hit = found in fast cache; Miss = CPU stalls briefly while fetching a block/line from lower DRAM/next cache level.',
        ],
      },
      keyTakeaways: [
        'SRAM = 6 transistors/bit, static (no refresh), fast (~ns), expensive, volatile -> L1/L2/L3 Caches & Register Files.',
        'DRAM = 1 transistor + 1 capacitor (1T1C), dynamic (needs periodic refresh), slower, high density & cheap, volatile -> Main Memory.',
        'Both SRAM and DRAM are **volatile** (lose contents when power is off), unlike ROM / Flash SSD.',
        'Cache relies on Temporal Locality (time reuse) + Spatial Locality (nearby address reuse) to achieve high hit rates.',
      ],
      formulasOrSnippets: [
        {
          label: 'SRAM vs DRAM + Cache Pyramid Comparison (Unit2_Session21)',
          language: 'table',
          content:
`Feature        | SRAM (Static RAM)           | DRAM (Dynamic RAM)
---------------+-----------------------------+-------------------------------
Cell Circuit   | 6 Transistors (flip-flop)   | 1 Transistor + 1 Capacitor
Refresh Needed | No (holds while powered)    | Yes (capacitor leaks charge)
Speed          | Very Fast (~1–10 ns)        | Slower (~50–100 ns)
Density & Cost | Low density, Expensive      | High density, Economical
Typical Role   | L1 / L2 / L3 Cache, RegFile | Main System RAM (DDR4/DDR5)`,
        },
      ],
      workedExamples: [
        {
          title: 'Identify Temporal vs Spatial Locality in a Loop',
          problem: 'In `for (i = 0; i < 1000; i++) sum += A[i];`, which accesses show Temporal Locality and which show Spatial Locality?',
          steps: [
            '`sum`, `i`, and the loop machine instructions sit at the SAME addresses accessed 1,000 times in a row -> **Temporal Locality**.',
            '`A[0], A[1], A[2]...` sit in contiguous adjacent RAM words -> loading one cache block brings `A[0..7]` in together -> **Spatial Locality**.',
          ],
          finalAnswer: 'sum/i/loop-body = Temporal; sequential array A[i] = Spatial',
        },
      ],
      examTips40: [
        'Always mention **6T vs 1T1C + Refresh requirement** in any SRAM vs DRAM answer—that single sentence scores key rubric points.',
        'Note how Hack compares: Hack\'s `RAM16K` acts conceptually like fast on-chip SRAM (single-cycle flat memory, no cache/DRAM refresh modeled), whereas real hardware uses the L1/L2/L3 SRAM + DRAM hierarchy.',
      ],
      commonTraps: [
        'Saying SRAM is non-volatile because it is "Static" — WRONG! Both SRAM and DRAM are volatile; "Static" only means it doesn\'t need periodic charge refresh while powered on.',
        'Mixing up Temporal (same address again soon) with Spatial (neighboring addresses soon).',
      ],
      selfCheck: [
        {
          id: '2-8-q1',
          prompt: 'Why must DRAM be refreshed periodically while SRAM does not?',
          answer: 'DRAM stores each bit on a tiny 1T1C capacitor that leaks electrical charge over milliseconds and must be rewritten; SRAM stores bits in cross-coupled bistable flip-flops (6T) that hold state as long as power stays on.',
          reasoning: '1T1C gives high density at the cost of charge leakage.',
          marks: 2,
        },
        {
          id: '2-8-q2',
          prompt: 'Reading `arr[0]`, `arr[1]`, `arr[2]` sequentially benefits primarily from which principle?',
          options: ['Spatial Locality', 'Temporal Locality', 'Cache Refresh', 'Clock Skew'],
          answer: 'Spatial Locality',
          reasoning: 'Contiguous elements sit at adjacent memory locations (fetched together in a cache line).',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch2-counters-shift-fsm',
      chapterId: 2,
      code: '2.9',
      title: 'Sequential Applications: Counters, Shift Registers & FSMs (Moore/Mealy)',
      estimatedMinutes: 18,
      syllabusTags: ['Binary & Ring Counters', 'Shift Registers SISO/SIPO/PISO', 'Moore vs Mealy FSM', '2-State Toggle FSM'],
      sourceRefs: ['Unit2_Session22.pdf', 'QuestionBank_Unit2.pdf', 'Textbook Fundamentals'],
      missingNoteFlag:
        'Missing Slides Flag: Unit2_Session23.pdf (Finite State Machines) was not inside Unit 2.zip. The Moore vs Mealy contrast and 2-state toggle FSM below come directly from QuestionBank_Unit2.pdf (Short Q13, Long Q8) and standard digital logic fundamentals.',
      simpleExplanation: {
        hook: 'Outside CPU RAM, how do Flip-Flops power everyday circuits like clocks, USB serial cables, and traffic lights?',
        paragraphs: [
          '**1. Counters:** A **3-bit Binary Counter** steps through `000 -> 001 -> 010 -> ... -> 111 -> 000` (modulo `2^n = 8`, built with T/JK/D Flip-Flops). A **Ring Counter** passes a single `1` around a closed loop of `n` Flip-Flops (`1000 -> 0100 -> 0010 -> 0001 -> 1000`), having **n states** (not `2^n`!) useful for one-hot timing control.',
          '**2. Shift Registers:** Wire DFFs in a daisy-chain (`Q0 -> D1, Q1 -> D2, Q2 -> D3`) sharing one clock! Every clock tick slides bits one step right—acting as an **n-cycle delay line** or data converter: **SISO** (Serial-In Serial-Out), **SIPO** (Serial-In Parallel-Out, e.g., catching a serial wire into a byte), **PISO** (Parallel-In Serial-Out, sending a byte down 1 USB/UART wire), and **PIPO**.',
          '**3. Finite State Machines (FSMs):** Any sequential controller with finite states (`Traffic Light`, `Vending Machine`, `Door Toggle`). Two classic models: **Moore Machine** (output depends ONLY on current **State** -> glitch-free, changes only on clock edges) vs **Mealy Machine** (output depends on current **State AND Inputs** -> responds faster/within same cycle, often needs fewer states, but can pass input glitches!).'
        ],
        analogyTitle: 'Conveyor Belt vs One-Hot Baton vs Traffic Controller',
        analogyBody:
          'A Shift Register is an airport conveyor belt: every tick moves luggage one slot forward. A Ring Counter is 4 runners passing ONE baton in a circle (`1000 -> 0100 -> ...`). An FSM is a traffic signal controller switching cleanly between discrete colored states.',
        stepByStep: [
          '3-bit Binary Counter: `2^3 = 8` states (`000`..`111`); synchronous counters clock all FFs together (fast), ripple counters cascade outputs as clocks (cumulative delay).',
          'n-bit Ring Counter: connects `Q_{n-1}` back to `D_0`, seeded with one `1` -> exact **`n` states**, one-hot decoded automatically!',
          'SIPO vs PISO: SIPO turns 1 serial line into n parallel bits (receiver); PISO turns n parallel bits into 1 serial bit stream (transmitter).',
          '2-State Toggle Moore FSM (`QuestionBank_Unit2 Long Q8`): State `S0` (out=`0`), State `S1` (out=`1`). Input `x=0` stays in same state; input `x=1` toggles `S0 <-> S1`! Hardware = 1 DFF (`Q`) + 1 `Xor(a=Q, b=x, out=D_next)`, `out = Q`!',
        ],
      },
      keyTakeaways: [
        'Binary counter = `2^n` states; Ring counter = `n` states (1-hot encoded, zero extra decoder needed).',
        'Shift register types: SISO (delay line), SIPO (serial->parallel), PISO (parallel->serial), PIPO (parallel load).',
        'Moore FSM: `Output = f(State)` (safer, synchronized to clock, may need 1 extra state).',
        'Mealy FSM: `Output = f(State, Input)` (fewer states & immediate response, vulnerable to input glitches).',
      ],
      formulasOrSnippets: [
        {
          label: 'Moore vs Mealy Comparison + 2-State Toggle FSM Hardware (QuestionBank_Unit2 Q13 & L8)',
          language: 'hdl',
          content:
`// Moore vs Mealy Summary:
// Moore : Output depends ONLY on Present State      (changes only at clock edge)
// Mealy : Output depends on Present State + Inputs  (changes immediately if input changes)

// QuestionBank_Unit2 Long Q8: 2-State Toggle Moore FSM
// States: S0 (Q=0, out=0), S1 (Q=1, out=1).
// Transition: if x==1 toggle state (Q_next = Q XOR x), else hold.
CHIP ToggleFSM {
    IN x; OUT out;
    PARTS:
    Xor(a=q, b=x, out=dnext);
    DFF(in=dnext, out=q, out=out); // Moore: out depends strictly on state q!
}`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace a 4-bit SISO Shift Register Delay Line',
          problem: 'Initially a 4-bit SISO register (`Q0 Q1 Q2 Q3`) holds `0000`. We feed serial bit `1` followed by `0, 0, 0`. When does `1` appear at `Q3`?',
          steps: [
            'Tick 1 (`in=1`): `Q0 Q1 Q2 Q3 = 1000`.',
            'Tick 2 (`in=0`): `Q0 Q1 Q2 Q3 = 0100`.',
            'Tick 3 (`in=0`): `Q0 Q1 Q2 Q3 = 0010`.',
            'Tick 4 (`in=0`): `Q0 Q1 Q2 Q3 = 0001` -> `1` exits after **4 clock cycles**!',
          ],
          finalAnswer: 'After 4 clock ticks (an n-bit SISO shift register delays data by n clock cycles).',
        },
      ],
      examTips40: [
        'For 2-mark `Moore vs Mealy`: state the formula difference (`f(State)` vs `f(State, Input)`), glitch behavior (Moore safer/sync vs Mealy faster/async), and state count (Mealy usually <= Moore states).',
        'Know the 4-bit SISO/SIPO/PISO acronyms cold and give 1 concrete hardware use case for each (SISO = delay line, PISO/SIPO = serial communication like UART/SPI).',
      ],
      commonTraps: [
        'Saying an n-bit Ring Counter has `2^n` states (WRONG—a Ring Counter only circulates a single 1, so it has only **`n`** states; a Johnson/twisted-ring counter has `2n` states).',
        'Drawing Mealy output inside the state circle instead of on the transition arrow `input / output`!',
      ],
      selfCheck: [
        {
          id: '2-9-q1',
          prompt: 'How many unique states does a 4-bit Ring Counter cycle through compared to a 4-bit Binary Counter?',
          answer: '4-bit Ring Counter = 4 states (`1000, 0100, 0010, 0001`); 4-bit Binary Counter = 2^4 = 16 states (`0000`..`1111`).',
          reasoning: 'A standard ring counter circulates one hot bit across n flip-flops.',
          marks: 2,
        },
        {
          id: '2-9-q2',
          prompt: 'In which FSM type do outputs depend strictly on the current state, ensuring glitch-free synchronous changes?',
          options: ['Moore Machine', 'Mealy Machine'],
          answer: 'Moore Machine',
          reasoning: 'Moore outputs depend solely on flip-flop state Q, never directly on unsynchronized inputs.',
          marks: 1,
        },
      ],
    },
  ],
};
