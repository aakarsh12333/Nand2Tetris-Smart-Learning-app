export interface LessonItem {
  id: string;
  chipName: string;
  title: string;
  durationMins: number;
  summary: string;
  hdlSnippet: string;
}

export interface ChapterData {
  id: number;
  label: string;
  title: string;
  shortSubtitle: string;
  description: string;
  featuredChip: string;
  lessonCount: number;
  rating: string;
  badgeColorClass: string;
  image: string;
  imageAlt: string;
  keywords: string;
  defaultCompletedIds: string[];
  defaultBookmarked: boolean;
  peersCount: string;
  lessons: LessonItem[];
}

export interface MonthlyProgress {
  id: string;
  month: string;
  lessons: number;
  hours: number;
  barHeightClass: string;
  hoursBarHeightClass: string;
  colorClass: string;
  highlightChip: string;
  insight: string;
}

export interface StudyNotification {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  chapterId: number;
  read: boolean;
}

export const HERO_IMAGE = '/src/assets/images/hero_hardware_desk_1796485780764.jpg';
export const GOAL_READER_IMAGE = '/src/assets/images/goal_cozy_reader_1796485780367.jpg';

export const CHAPTERS: ChapterData[] = [
  {
    id: 1,
    label: 'Chapter 1 · Unit 1',
    title: 'Boolean & Arithmetic Foundations',
    shortSubtitle: 'Number Systems, Boolean Laws, HDL, Mux/DMux, Adders, Hack ALU & CMOS/TTL',
    description:
      'Build from NAND gates and Boolean algebra through 16-bit adders, the full Hack ALU, and TTL/CMOS physics.',
    featuredChip: 'ALU.hdl / Mux16',
    lessonCount: 15,
    rating: '4.9',
    badgeColorClass: 'bg-accent-yellow',
    image: '/src/assets/images/chapter1_boolean_logic_1796485780607.jpg',
    imageAlt: 'Boolean logic and arithmetic ALU illustration for Chapter 1',
    keywords:
      'chapter 1 unit 1 boolean logic arithmetic nand not and or xor mux dmux hdl halfadder fulladder add16 inc16 alu bitwise ttl cmos power delay',
    defaultBookmarked: false,
    peersCount: '',
    defaultCompletedIds: [],
    lessons: [
      {
        id: 'ch1-1',
        chipName: 'Not.hdl',
        title: 'Elementary Not Gate',
        durationMins: 10,
        summary: 'Invert a single bit by tying both inputs of a Nand gate together.',
        hdlSnippet: `CHIP Not {\n  IN in;\n  OUT out;\n  PARTS:\n  Nand(a=in, b=in, out=out);\n}`,
      },
      {
        id: 'ch1-2',
        chipName: 'And.hdl',
        title: 'Elementary And Gate',
        durationMins: 10,
        summary: 'Invert the output of a Nand gate to obtain logical conjunction.',
        hdlSnippet: `CHIP And {\n  IN a, b;\n  OUT out;\n  PARTS:\n  Nand(a=a, b=b, out=nandOut);\n  Not(in=nandOut, out=out);\n}`,
      },
      {
        id: 'ch1-3',
        chipName: 'Or.hdl',
        title: 'Elementary Or Gate',
        durationMins: 12,
        summary: 'Apply De Morgan’s law using Not and Nand primitives.',
        hdlSnippet: `CHIP Or {\n  IN a, b;\n  OUT out;\n  PARTS:\n  Not(in=a, out=notA);\n  Not(in=b, out=notB);\n  Nand(a=notA, b=notB, out=out);\n}`,
      },
      {
        id: 'ch1-4',
        chipName: 'Xor.hdl',
        title: 'Exclusive-Or Gate',
        durationMins: 14,
        summary: 'Output 1 strictly when inputs a and b differ.',
        hdlSnippet: `CHIP Xor {\n  IN a, b;\n  OUT out;\n  PARTS:\n  Not(in=a, out=notA);\n  Not(in=b, out=notB);\n  And(a=a, b=notB, out=aAndNotB);\n  And(a=notA, b=b, out=notAAndB);\n  Or(a=aAndNotB, b=notAAndB, out=out);\n}`,
      },
      {
        id: 'ch1-5',
        chipName: 'Mux.hdl',
        title: '2-to-1 Multiplexor',
        durationMins: 15,
        summary: 'Select between input a (sel=0) and input b (sel=1).',
        hdlSnippet: `CHIP Mux {\n  IN a, b, sel;\n  OUT out;\n  PARTS:\n  Not(in=sel, out=notSel);\n  And(a=a, b=notSel, out=selA);\n  And(a=b, b=sel, out=selB);\n  Or(a=selA, b=selB, out=out);\n}`,
      },
      {
        id: 'ch1-6',
        chipName: 'DMux.hdl',
        title: '1-to-2 Demultiplexor',
        durationMins: 12,
        summary: 'Route a single input bit to output a or b based on sel.',
        hdlSnippet: `CHIP DMux {\n  IN in, sel;\n  OUT a, b;\n  PARTS:\n  Not(in=sel, out=notSel);\n  And(a=in, b=notSel, out=a);\n  And(a=in, b=sel, out=b);\n}`,
      },
      {
        id: 'ch1-7',
        chipName: 'Not16.hdl',
        title: '16-Bit Bus Inverter',
        durationMins: 10,
        summary: 'Apply bitwise Not across all 16 lines of an input bus.',
        hdlSnippet: `CHIP Not16 {\n  IN in[16];\n  OUT out[16];\n  PARTS:\n  Not(in=in[0], out=out[0]);\n  // ... repeated for bits 1..15\n}`,
      },
      {
        id: 'ch1-8',
        chipName: 'And16.hdl',
        title: '16-Bit Bitwise And',
        durationMins: 10,
        summary: 'Compute pairwise And across two 16-bit buses.',
        hdlSnippet: `CHIP And16 {\n  IN a[16], b[16];\n  OUT out[16];\n  PARTS:\n  And(a=a[0], b=b[0], out=out[0]);\n  // ... repeated for bits 1..15\n}`,
      },
      {
        id: 'ch1-9',
        chipName: 'Or16.hdl',
        title: '16-Bit Bitwise Or',
        durationMins: 10,
        summary: 'Compute pairwise Or across two 16-bit buses.',
        hdlSnippet: `CHIP Or16 {\n  IN a[16], b[16];\n  OUT out[16];\n  PARTS:\n  Or(a=a[0], b=b[0], out=out[0]);\n  // ... repeated for bits 1..15\n}`,
      },
      {
        id: 'ch1-10',
        chipName: 'Mux16.hdl',
        title: '16-Bit Multiplexor',
        durationMins: 15,
        summary: 'Choose between two 16-bit buses using a shared selector bit.',
        hdlSnippet: `CHIP Mux16 {\n  IN a[16], b[16], sel;\n  OUT out[16];\n  PARTS:\n  Mux(a=a[0], b=b[0], sel=sel, out=out[0]);\n  // ... repeated for bits 1..15\n}`,
      },
      {
        id: 'ch1-11',
        chipName: 'Or8Way.hdl',
        title: '8-Way Or Gate',
        durationMins: 12,
        summary: 'Output 1 if any of the 8 input bits is 1.',
        hdlSnippet: `CHIP Or8Way {\n  IN in[8];\n  OUT out;\n  PARTS:\n  Or(a=in[0], b=in[1], out=o01);\n  Or(a=in[2], b=in[3], out=o23);\n  // cascade remaining pairs\n}`,
      },
      {
        id: 'ch1-12',
        chipName: 'Mux4Way16.hdl',
        title: '4-Way 16-Bit Multiplexor',
        durationMins: 16,
        summary: 'Stage two Mux16 gates into a final Mux16 controlled by sel[0..1].',
        hdlSnippet: `CHIP Mux4Way16 {\n  IN a[16], b[16], c[16], d[16], sel[2];\n  OUT out[16];\n  PARTS:\n  Mux16(a=a, b=b, sel=sel[0], out=ab);\n  Mux16(a=c, b=d, sel=sel[0], out=cd);\n  Mux16(a=ab, b=cd, sel=sel[1], out=out);\n}`,
      },
      {
        id: 'ch1-13',
        chipName: 'Mux8Way16.hdl',
        title: '8-Way 16-Bit Multiplexor',
        durationMins: 16,
        summary: 'Combine two Mux4Way16 chips with a top-level Mux16.',
        hdlSnippet: `CHIP Mux8Way16 {\n  IN a[16], b[16], c[16], d[16], e[16], f[16], g[16], h[16], sel[3];\n  OUT out[16];\n  PARTS:\n  Mux4Way16(a=a, b=b, c=c, d=d, sel=sel[0..1], out=q1);\n  Mux4Way16(a=e, b=f, c=g, d=h, sel=sel[0..1], out=q2);\n  Mux16(a=q1, b=q2, sel=sel[2], out=out);\n}`,
      },
      {
        id: 'ch1-14',
        chipName: 'DMux4Way.hdl',
        title: '4-Way Demultiplexor',
        durationMins: 14,
        summary: 'Split an incoming bit to one of four channels using sel[0..1].',
        hdlSnippet: `CHIP DMux4Way {\n  IN in, sel[2];\n  OUT a, b, c, d;\n  PARTS:\n  DMux(in=in, sel=sel[1], a=top, b=bot);\n  DMux(in=top, sel=sel[0], a=a, b=b);\n  DMux(in=bot, sel=sel[0], a=c, b=d);\n}`,
      },
      {
        id: 'ch1-15',
        chipName: 'DMux8Way.hdl',
        title: '8-Way Demultiplexor',
        durationMins: 14,
        summary: 'Route an incoming bit across eight outputs using hierarchical DMux.',
        hdlSnippet: `CHIP DMux8Way {\n  IN in, sel[3];\n  OUT a, b, c, d, e, f, g, h;\n  PARTS:\n  DMux(in=in, sel=sel[2], a=lo, b=hi);\n  DMux4Way(in=lo, sel=sel[0..1], a=a, b=b, c=c, d=d);\n  DMux4Way(in=hi, sel=sel[0..1], a=e, b=f, c=g, d=h);\n}`,
      },
    ],
  },
  {
    id: 2,
    label: 'Chapter 2 · Unit 2',
    title: 'Sequential Logic & Memory Hierarchy',
    shortSubtitle: 'Latches, DFF, Bit/Register, Hierarchical RAM, PC, MMIO, Cache & FSMs',
    description:
      'Master clock edges, latches/DFFs, RAM8–RAM16K, PC priority, Screen/Keyboard MMIO, SRAM/DRAM, and FSMs.',
    featuredChip: 'RAM16K / PC.hdl',
    lessonCount: 12,
    rating: '4.9',
    badgeColorClass: 'bg-accent-mint',
    image: '/src/assets/images/chapter2_boolean_arithmetic_1796485782820.jpg',
    imageAlt: 'Sequential memory and hierarchy illustration for Chapter 2',
    keywords:
      'chapter 2 unit 2 sequential logic dff latch sr bit register ram8 ram64 ram512 ram4k ram16k 8k pc counter memory mmio screen keyboard sram dram cache locality fsm moore mealy',
    defaultBookmarked: false,
    peersCount: '',
    defaultCompletedIds: [],
    lessons: [
      {
        id: 'ch2-1',
        chipName: 'Binary.notes',
        title: 'Binary Numbers & Base-2',
        durationMins: 12,
        summary: 'Represent unsigned integers using positional powers of two.',
        hdlSnippet: `// 16-bit unsigned range: 0 .. 65535\n// MSB weight = 2^15 = 32768`,
      },
      {
        id: 'ch2-2',
        chipName: 'TwosComp.notes',
        title: "Two's Complement Negation",
        durationMins: 15,
        summary: 'Encode signed 16-bit integers (-32768..32767) with unified addition.',
        hdlSnippet: `// -x = (~x) + 1 (modulo 2^16)\n// MSB = 1 indicates negative integer (ng = 1)`,
      },
      {
        id: 'ch2-3',
        chipName: 'HalfAdder.hdl',
        title: 'Half Adder Gate',
        durationMins: 15,
        summary: 'Compute the sum (Xor) and carry (And) of two single bits.',
        hdlSnippet: `CHIP HalfAdder {\n  IN a, b;\n  OUT sum, carry;\n  PARTS:\n  Xor(a=a, b=b, out=sum);\n  And(a=a, b=b, out=carry);\n}`,
      },
      {
        id: 'ch2-4',
        chipName: 'FullAdder.hdl',
        title: 'Full Adder Gate',
        durationMins: 18,
        summary: 'Add three single bits (a, b, c) using two HalfAdders and an Or.',
        hdlSnippet: `CHIP FullAdder {\n  IN a, b, c;\n  OUT sum, carry;\n  PARTS:\n  HalfAdder(a=a, b=b, sum=s1, carry=c1);\n  HalfAdder(a=s1, b=c, sum=sum, carry=c2);\n  Or(a=c1, b=c2, out=carry);\n}`,
      },
      {
        id: 'ch2-5',
        chipName: 'Add16.hdl',
        title: '16-Bit Ripple Carry Adder',
        durationMins: 20,
        summary: 'Chain 1 HalfAdder and 15 FullAdders to sum two 16-bit buses.',
        hdlSnippet: `CHIP Add16 {\n  IN a[16], b[16];\n  OUT out[16];\n  PARTS:\n  HalfAdder(a=a[0], b=b[0], sum=out[0], carry=c0);\n  FullAdder(a=a[1], b=b[1], c=c0, sum=out[1], carry=c1);\n  // ... cascade through bit 15\n}`,
      },
      {
        id: 'ch2-6',
        chipName: 'Inc16.hdl',
        title: '16-Bit Incrementer',
        durationMins: 12,
        summary: 'Add constant 1 to a 16-bit bus using Add16.',
        hdlSnippet: `CHIP Inc16 {\n  IN in[16];\n  OUT out[16];\n  PARTS:\n  Add16(a=in, b[0]=true, b[1..15]=false, out=out);\n}`,
      },
      {
        id: 'ch2-7',
        chipName: 'ALU-PreX.hdl',
        title: 'ALU Input X Pre-Processing',
        durationMins: 15,
        summary: 'Apply zx (zero) and nx (negate) stages to input x[16].',
        hdlSnippet: `Mux16(a=x, b=false, sel=zx, out=x1);\nNot16(in=x1, out=notX1);\nMux16(a=x1, b=notX1, sel=nx, out=x2);`,
      },
      {
        id: 'ch2-8',
        chipName: 'ALU-PreY.hdl',
        title: 'ALU Input Y Pre-Processing',
        durationMins: 15,
        summary: 'Apply zy (zero) and ny (negate) stages to input y[16].',
        hdlSnippet: `Mux16(a=y, b=false, sel=zy, out=y1);\nNot16(in=y1, out=notY1);\nMux16(a=y1, b=notY1, sel=ny, out=y2);`,
      },
      {
        id: 'ch2-9',
        chipName: 'ALU-Func.hdl',
        title: 'ALU Core Operation (Add / And)',
        durationMins: 18,
        summary: 'Select between x2 + y2 (f=1) and x2 & y2 (f=0).',
        hdlSnippet: `Add16(a=x2, b=y2, out=addXY);\nAnd16(a=x2, b=y2, out=andXY);\nMux16(a=andXY, b=addXY, sel=f, out=fOut);`,
      },
      {
        id: 'ch2-10',
        chipName: 'ALU-Flags.hdl',
        title: 'Zero (zr) & Negative (ng) Flags',
        durationMins: 20,
        summary: 'Derive zr via two Or8Way gates and ng directly from out[15].',
        hdlSnippet: `Or8Way(in=low8, out=orLow);\nOr8Way(in=high8, out=orHigh);\nOr(a=orLow, b=orHigh, out=nonZero);\nNot(in=nonZero, out=zr);`,
      },
      {
        id: 'ch2-11',
        chipName: 'ALU.hdl',
        title: 'Complete 16-Bit Hack ALU',
        durationMins: 25,
        summary: 'Assemble all 6 control bits and verify 18 canonical functions.',
        hdlSnippet: `CHIP ALU {\n  IN x[16], y[16], zx, nx, zy, ny, f, no;\n  OUT out[16], zr, ng;\n  // Full combinational datapath\n}`,
      },
      {
        id: 'ch2-12',
        chipName: 'ALU.tst',
        title: 'Hardware Simulator Verification',
        durationMins: 15,
        summary: 'Pass ALU-nostat.tst and full ALU.tst comparison scripts.',
        hdlSnippet: `// Hardware Simulator check:\n// Comparison ended successfully (36/36 test vectors)`,
      },
    ],
  },
  {
    id: 3,
    label: 'Chapter 3 · Unit 3',
    title: 'CPU Architecture',
    shortSubtitle: 'Hack Computer, Von Neumann/Harvard, i15 Control, Jump Logic & Pipelining',
    description:
      'Architect the Hack CPU, fetch-execute timing, hardwired vs microcode control, RISC/CISC, and pipelines.',
    featuredChip: 'CPU.hdl / Computer',
    lessonCount: 10,
    rating: '4.8',
    badgeColorClass: 'bg-accent-sky',
    image: '/src/assets/images/chapter3_sequential_logic_1796485783559.jpg',
    imageAlt: 'CPU architecture and pipeline datapath illustration for Chapter 3',
    keywords:
      'chapter 3 unit 3 cpu architecture computer rom32k von neumann bottleneck harvard i15 gating zr ng pos jump overflow fetch decode execute hardwired microprogrammed risc cisc pipeline hazards',
    defaultBookmarked: false,
    peersCount: '',
    defaultCompletedIds: [],
    lessons: [
      {
        id: 'ch3-1',
        chipName: 'DFF.notes',
        title: 'Clock Cycles & D Flip-Flop',
        durationMins: 15,
        summary: 'Understand discrete time ticks and out(t) = in(t-1) state retention.',
        hdlSnippet: `// Primitive clocked gate:\n// DFF(in=d, out=q); // q(t) = d(t-1)`,
      },
      {
        id: 'ch3-2',
        chipName: 'Bit.hdl',
        title: '1-Bit Memory Cell',
        durationMins: 16,
        summary: 'Feedback loop with Mux and DFF controlled by load signal.',
        hdlSnippet: `CHIP Bit {\n  IN in, load;\n  OUT out;\n  PARTS:\n  Mux(a=prev, b=in, sel=load, out=dIn);\n  DFF(in=dIn, out=prev, out=out);\n}`,
      },
      {
        id: 'ch3-3',
        chipName: 'Register.hdl',
        title: '16-Bit Register',
        durationMins: 15,
        summary: 'Compose 16 parallel Bit cells sharing one load control line.',
        hdlSnippet: `CHIP Register {\n  IN in[16], load;\n  OUT out[16];\n  PARTS:\n  Bit(in=in[0], load=load, out=out[0]);\n  // ... repeated for bits 1..15\n}`,
      },
      {
        id: 'ch3-4',
        chipName: 'RAM8.hdl',
        title: '8-Register RAM Bank',
        durationMins: 20,
        summary: 'Use DMux8Way for write enable and Mux8Way16 for read selection.',
        hdlSnippet: `CHIP RAM8 {\n  IN in[16], load, address[3];\n  OUT out[16];\n  PARTS:\n  DMux8Way(in=load, sel=address, a=l0, b=l1, c=l2, d=l3, e=l4, f=l5, g=l6, h=l7);\n  // 8 Registers + Mux8Way16\n}`,
      },
      {
        id: 'ch3-5',
        chipName: 'RAM64.hdl',
        title: '64-Register RAM Bank',
        durationMins: 20,
        summary: 'Split 6-bit address into bank select [3..5] and inner address [0..2].',
        hdlSnippet: `DMux8Way(in=load, sel=address[3..5], a=l0, ...);\nRAM8(in=in, load=l0, address=address[0..2], out=r0);`,
      },
      {
        id: 'ch3-6',
        chipName: 'RAM512.hdl',
        title: '512-Word RAM Module',
        durationMins: 18,
        summary: 'Scale hierarchically using 8 RAM64 modules and 9-bit addressing.',
        hdlSnippet: `DMux8Way(in=load, sel=address[6..8], a=l0, ...);\nRAM64(in=in, load=l0, address=address[0..5], out=r0);`,
      },
      {
        id: 'ch3-7',
        chipName: 'RAM4K.hdl',
        title: '4K-Word RAM Module',
        durationMins: 18,
        summary: 'Address 4,096 16-bit words across 8 RAM512 banks.',
        hdlSnippet: `DMux8Way(in=load, sel=address[9..11], a=l0, ...);\nRAM512(in=in, load=l0, address=address[0..8], out=r0);`,
      },
      {
        id: 'ch3-8',
        chipName: 'RAM16K.hdl',
        title: '16K Main Data Memory',
        durationMins: 20,
        summary: 'Combine 4 RAM4K banks with DMux4Way and Mux4Way16.',
        hdlSnippet: `DMux4Way(in=load, sel=address[12..13], a=l0, b=l1, c=l2, d=l3);\nRAM4K(in=in, load=l0, address=address[0..11], out=r0);`,
      },
      {
        id: 'ch3-9',
        chipName: 'PC.hdl',
        title: '16-Bit Program Counter',
        durationMins: 22,
        summary: 'Prioritize reset > load > inc > hold over a 16-bit Register.',
        hdlSnippet: `Inc16(in=curr, out=incOut);\nMux16(a=curr, b=incOut, sel=inc, out=m1);\nMux16(a=m1, b=in, sel=load, out=m2);\nMux16(a=m2, b=false, sel=reset, out=next);\nRegister(in=next, load=true, out=curr, out=out);`,
      },
      {
        id: 'ch3-10',
        chipName: 'RAM16K.tst',
        title: 'Clocked Memory Test Suite',
        durationMins: 15,
        summary: 'Validate write-through latency and reset priority in simulator.',
        hdlSnippet: `// Tick / Tock cycle check across 16,384 addresses`,
      },
    ],
  },
  {
    id: 4,
    label: 'Chapter 4 · Unit 4',
    title: 'Machine Language & Assembler',
    shortSubtitle: 'Hack ISA, Pointers/Arrays, Screen/Keyboard I/O, Two-Pass Assembler & Security',
    description:
      'Write Hack assembly (Mult/Fill), trace Pass 1/Pass 2 symbol assembly, toolchain stages, and ROM security.',
    featuredChip: 'Fill.asm / Assembler',
    lessonCount: 14,
    rating: '4.9',
    badgeColorClass: 'bg-accent-lilac',
    image: '/src/assets/images/chapter4_machine_language_1796485782369.jpg',
    imageAlt: 'Hack machine language and two-pass assembler illustration for Chapter 4',
    keywords:
      'chapter 4 unit 4 machine language assembler hack assembly mult fill screen keyboard pointers arrays two pass forward reference symbol table linker loader syscall buffer overflow',
    defaultBookmarked: false,
    peersCount: '',
    defaultCompletedIds: [],
    lessons: [
      {
        id: 'ch4-1',
        chipName: 'HackSpec.notes',
        title: 'A-Instructions & C-Instructions',
        durationMins: 15,
        summary: 'Learn 16-bit instruction formats for @value and dest=comp;jump.',
        hdlSnippet: `@17        // A = 17 (0000000000010001)\nD=A        // D = 17`,
      },
      {
        id: 'ch4-2',
        chipName: 'Registers.notes',
        title: 'A, D, and M Virtual Registers',
        durationMins: 14,
        summary: 'Distinguish data register D, address register A, and RAM[A] (M).',
        hdlSnippet: `@R0\nD=M        // D = RAM[0]\n@R1\nM=D        // RAM[1] = D`,
      },
      {
        id: 'ch4-3',
        chipName: 'Branching.asm',
        title: 'Conditional & Unconditional Jumps',
        durationMins: 16,
        summary: 'Use JEQ, JGT, JLT, JLE, and JMP with symbolic labels.',
        hdlSnippet: `@R0\nD=M\n@POSITIVE\nD;JGT      // Jump if RAM[0] > 0`,
      },
      {
        id: 'ch4-4',
        chipName: 'Variables.asm',
        title: 'Variables & Loop Counters',
        durationMins: 14,
        summary: 'Allocate variables starting at RAM[16] for structured loops.',
        hdlSnippet: `@i\nM=1        // i = 1\n@sum\nM=0        // sum = 0`,
      },
      {
        id: 'ch4-5',
        chipName: 'Pointers.asm',
        title: 'Pointer Arithmetic & Arrays',
        durationMins: 18,
        summary: 'Iterate over contiguous memory ranges by mutating base pointers.',
        hdlSnippet: `@arr\nD=M\n@i\nA=D+M      // A = arr + i\nM=-1       // RAM[arr + i] = -1`,
      },
      {
        id: 'ch4-6',
        chipName: 'Screen.notes',
        title: 'Memory-Mapped Screen (16384)',
        durationMins: 15,
        summary: 'Map 256×512 monochrome pixels across 8,192 16-bit words.',
        hdlSnippet: `@SCREEN    // 16384\nM=-1       // Blacken first 16 pixels of row 0`,
      },
      {
        id: 'ch4-7',
        chipName: 'Keyboard.notes',
        title: 'Keyboard Register (24576)',
        durationMins: 12,
        summary: 'Poll RAM[24576] to read live ASCII scan codes from keyboard.',
        hdlSnippet: `@KBD       // 24576\nD=M        // D = current pressed key code`,
      },
      {
        id: 'ch4-8',
        chipName: 'Mult-Design.asm',
        title: 'Repeated Addition Algorithm',
        durationMins: 15,
        summary: 'Plan loop invariants for R2 = R0 * R1 without mutating R0/R1.',
        hdlSnippet: `// Invariant: R2 + (i * R0) == R1 * R0`,
      },
      {
        id: 'ch4-9',
        chipName: 'Mult.asm',
        title: 'Implement Mult.asm',
        durationMins: 22,
        summary: 'Write and trace Hack multiplication program.',
        hdlSnippet: `@R2\nM=0\n@R1\nD=M\n@count\nM=D\n(LOOP)\n@count\nD=M\n@END\nD;JEQ\n@R0\nD=M\n@R2\nM=D+M\n@count\nM=M-1\n@LOOP\n0;JMP\n(END)\n@END\n0;JMP`,
      },
      {
        id: 'ch4-10',
        chipName: 'Mult.tst',
        title: 'CPU Emulator Test for Mult',
        durationMins: 12,
        summary: 'Verify zero cases, identity, and standard products in CPU Emulator.',
        hdlSnippet: `// Test cases: 0*0, 1*0, 0*2, 3*1, 2*4, 6*7`,
      },
      {
        id: 'ch4-11',
        chipName: 'Fill-Loop.asm',
        title: 'Infinite Keyboard Polling Loop',
        durationMins: 16,
        summary: 'Branch between fill-black (-1) and fill-white (0) on key state.',
        hdlSnippet: `(LISTEN)\n@KBD\nD=M\n@BLACK\nD;JNE\n@WHITE\n0;JMP`,
      },
      {
        id: 'ch4-12',
        chipName: 'Fill.asm',
        title: 'Implement Interactive Fill.asm',
        durationMins: 24,
        summary: 'Paint all 8,192 screen words smoothly while a key is pressed.',
        hdlSnippet: `@8192\nD=A\n@n\nM=D\n// Paint loop across @SCREEN..@SCREEN+8191`,
      },
      {
        id: 'ch4-13',
        chipName: 'Fill.tst',
        title: 'Interactive I/O Verification',
        durationMins: 12,
        summary: 'Test responsive black/white screen fills in CPU Emulator.',
        hdlSnippet: `// Hold any key -> full black screen\n// Release -> clean white screen`,
      },
      {
        id: 'ch4-14',
        chipName: 'Ch4-Review.notes',
        title: 'Part I Software-Hardware Bridge',
        durationMins: 15,
        summary: 'Connect Hack assembly semantics to Chapter 5 CPU datapath.',
        hdlSnippet: `// Ready for Chapter 5: Computer Architecture`,
      },
    ],
  },
];

export const MONTHLY_PROGRESS: MonthlyProgress[] = [
  {
    id: 'oct',
    month: 'Oct',
    lessons: 0,
    hours: 0,
    barHeightClass: 'h-16',
    hoursBarHeightClass: 'h-16',
    colorClass: 'bg-accent-yellow',
    highlightChip: '',
    insight: '',
  },
  {
    id: 'nov',
    month: 'Nov',
    lessons: 0,
    hours: 0,
    barHeightClass: 'h-16',
    hoursBarHeightClass: 'h-16',
    colorClass: 'bg-accent-mint',
    highlightChip: '',
    insight: '',
  },
  {
    id: 'dec',
    month: 'Dec',
    lessons: 0,
    hours: 0,
    barHeightClass: 'h-16',
    hoursBarHeightClass: 'h-16',
    colorClass: 'bg-accent-sky',
    highlightChip: '',
    insight: '',
  },
  {
    id: 'jan',
    month: 'Jan',
    lessons: 0,
    hours: 0,
    barHeightClass: 'h-16',
    hoursBarHeightClass: 'h-16',
    colorClass: 'bg-accent-lilac',
    highlightChip: '',
    insight: '',
  },
];

export const INITIAL_NOTIFICATIONS: StudyNotification[] = [];
