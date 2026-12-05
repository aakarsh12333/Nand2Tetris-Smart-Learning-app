import { StudyChapter } from '../types/study';

export const CHAPTER_1: StudyChapter = {
  id: 1,
  unitLabel: 'Chapter 1 · Unit 1',
  title: 'Boolean & Arithmetic Foundations',
  bookMapping: 'Nand2Tetris Book Ch. 1–2 + Unit 1 Sessions 1–13',
  hours: 12,
  courseOutcomes: 'CO1 · Apply Boolean algebra, HDL, and combinational/arithmetic circuits',
  summary:
    'Everything in a computer starts with binary voltage levels and a single universal building block: the NAND gate. In this chapter you move step by step from binary & 2\'s complement numbers, switches, and Boolean laws into Nand2Tetris HDL, 16-bit gates, Mux/DMux routers, adders, the full 16-bit Hack ALU, and TTL vs CMOS hardware physics.',
  examFocusSummary:
    'High-yield 40/40 targets: NAND universality proofs, De Morgan & Absorption laws, Bitwise masking in Python/C, HDL bus syntax (out[0..7], sub-bussing, common errors), Mux/DMux formulas, Ripple-Carry Adder overflow (C15 XOR C16), all 18 Hack ALU control combinations + zr/ng flags, and TTL vs CMOS power/delay formulas.',
  missingAlerts: [
    'Session9.pdf mentions 1-bit Mux4Way while N2T HDL Unit 1 and 2.pdf & Book Ch. 1 specify 16-bit Mux4Way16/Mux8Way16.',
    'Session 0 PPTX lists Lab 2 "Design 2-bit barrel/logical shifter", though no dedicated shifter PDF was included in Unit 1.zip.',
  ],
  topics: [
    {
      id: 'ch1-number-systems',
      chapterId: 1,
      code: '1.1',
      title: 'Number Systems, Binary Representation & Two\'s Complement',
      estimatedMinutes: 15,
      syllabusTags: ['Number systems', 'Binary / Hex', "2's Complement", '16-bit Hack range'],
      sourceRefs: ['Session1.pdf', 'Revision_Unit1.pdf', 'Book Ch. 2'],
      simpleExplanation: {
        hook: 'Why do computers think in 0 and 1, and how do they store negative numbers without a minus sign?',
        paragraphs: [
          'Humans count in base-10 because we have ten fingers. Electronic circuits only have two reliable voltage states—OFF (0 V, logic 0) and ON (e.g., 5 V or 3.3 V, logic 1)—so computers count in base-2 (binary). Every binary digit (bit) is worth a power of 2: 1, 2, 4, 8, 16, 32…',
          'To write long 16-bit binary strings without going cross-eyed, engineers group every 4 bits into one hexadecimal (base-16) digit using 0–9 and A–F (where A=10, B=11, C=12, D=13, E=14, F=15).',
          'For negative numbers, modern CPUs—including the 16-bit Hack computer—use Two\'s Complement. Why? Because with Two\'s Complement, subtraction x - y turns into simple addition x + (-y) using the exact same Adder hardware, and zero has only ONE representation (0000...0000).'
        ],
        analogyTitle: 'Car Odometer Analogy for 2\'s Complement',
        analogyBody:
          'Imagine a 4-digit odometer at 0000. Drive backward 1 km and it rolls over to 9999. In binary on a 4-bit odometer at 0000, stepping back 1 gives 1111 (-1), stepping back 2 gives 1110 (-2). Positive numbers live on the lower half (0000 to 0111 = 0 to +7) and negative numbers live on the upper half starting with MSB = 1 (1000 to 1111 = -8 to -1).',
        stepByStep: [
          'Binary -> Decimal: Multiply each bit by 2^position (from right, starting at 2^0) and sum.',
          'Decimal -> Binary: Repeatedly divide by 2 and read remainders bottom-to-top.',
          'Binary <-> Hex: Split binary into 4-bit nibbles from the right (pad left with 0s), convert each nibble (0–15) to 0–9 or A–F.',
          "2's Complement (-x): (1) Write x in N bits, (2) Flip every bit (1's complement), (3) Add 1. Shortcut: copy bits from the right up to and including the first 1, then flip every bit to its left!"
        ],
      },
      keyTakeaways: [
        'n-bit unsigned range: 0 to 2^n - 1 (for 16-bit Hack: 0 to 65,535).',
        "n-bit signed 2's complement range: -2^(n-1) to +2^(n-1) - 1 (for 16-bit Hack: -32,768 to +32,767).",
        'MSB (Most Significant Bit) = 1 means negative; MSB = 0 means zero or positive.',
        "In 2's complement, -(-32,768) wraps back to -32,768 because +32,768 does not exist in 16-bit signed form.",
        'Single representation of 0 eliminates the "+0 vs -0" bug found in Sign-Magnitude and 1\'s Complement.',
      ],
      formulasOrSnippets: [
        {
          label: 'Essential Number System Formulas (16-bit & General n-bit)',
          language: 'formula',
          content:
`Unsigned n-bit max     = 2^n - 1          (16-bit: 65,535)
Signed 2's comp range  = -2^(n-1) .. 2^(n-1)-1  (16-bit: -32,768 .. +32,767)
Two's Complement of x  = (~x) + 1  (mod 2^n)
Quick Hex nibble map   : 1010=A(10), 1011=B(11), 1100=C(12), 1101=D(13), 1110=E(14), 1111=F(15)
Bit weights (8-bit)    : 128  64  32  16 | 8  4  2  1`,
        },
      ],
      workedExamples: [
        {
          title: 'Convert -18 into 8-bit Two\'s Complement',
          problem: 'Find the 8-bit 2\'s complement binary and hexadecimal value of -18.',
          steps: [
            'Write +18 in 8-bit binary: 18 = 16 + 2 = 0001 0010.',
            'Invert all 8 bits (1\'s complement): 1110 1101.',
            'Add 1: 1110 1101 + 1 = 1110 1110.',
            'Convert nibbles to Hex: 1110 = 14 = E, so 1110 1110 = 0xEE.',
          ],
          finalAnswer: '1110 1110 (0xEE)',
        },
        {
          title: 'Decode 16-bit Signed Value 1111 1111 1111 1011',
          problem: 'What decimal integer does 0xFFFB represent in Hack 16-bit 2\'s complement?',
          steps: [
            'MSB is 1, so the number is negative.',
            'Flip all bits: 0000 0000 0000 0100 (= 4).',
            'Add 1: 4 + 1 = 5. Attach minus sign -> -5.',
          ],
          finalAnswer: '-5',
        },
      ],
      examTips40: [
        'Always specify the bit width (e.g., 8-bit or 16-bit) before taking 2\'s complement—forgetting leading zeros changes the flipped MSB!',
        'Examiners love asking "Why 2\'s complement instead of Sign-Magnitude?": state both reasons for full 2/2 marks: (1) unique zero, (2) same adder circuit handles addition and subtraction.',
        'Memorize Hack 16-bit boundaries: 32767 = 0x7FFF (0111 1111 1111 1111), -32768 = 0x8000 (1000 0000 0000 0000), -1 = 0xFFFF (1111 1111 1111 1111).',
      ],
      commonTraps: [
        'Computing 2\'s complement without padding +x to the full bit width first.',
        'Forgetting that 16-bit signed +32,767 + 1 wraps to -32,768 (overflow!).',
      ],
      selfCheck: [
        {
          id: '1-1-q1',
          prompt: 'Why does Two\'s Complement use only one representation for zero whereas Sign-Magnitude has two?',
          answer: 'In Sign-Magnitude, 0000...0 is +0 and 1000...0 is -0. In 2\'s complement, inverting 0000 gives 1111 and adding 1 overflows back to 0000 (discarding carry-out), so 1000...0 instead encodes -2^(n-1).',
          reasoning: 'Flipping 0 and adding 1 wraps around mod 2^n to 0 itself, leaving 1000...0 free for the extra negative value (-8 in 4-bit, -32768 in 16-bit).',
          marks: 2,
        },
        {
          id: '1-1-q2',
          prompt: 'Represent -25 in 8-bit Two\'s Complement and write it in Hex.',
          options: ['1110 0111 (0xE7)', '1110 0110 (0xE6)', '0001 1001 (0x19)', '1001 1001 (0x99)'],
          answer: '1110 0111 (0xE7)',
          reasoning: '+25 = 0001 1001. Flip bits -> 1110 0110. Add 1 -> 1110 0111 = 0xE7.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch1-switches-truth-tables',
      chapterId: 1,
      code: '1.2',
      title: 'Logic Gates as Physical Switches & Truth Tables',
      estimatedMinutes: 15,
      syllabusTags: ['Gates as switches', 'Truth tables', 'Relay/Transistor switching', 'Real-world logic'],
      sourceRefs: ['Session2.pdf', 'Session4.pdf', 'Book Ch. 1'],
      simpleExplanation: {
        hook: 'How can plain electricity flowing through wires make logical decisions like AND, OR, and NOT?',
        paragraphs: [
          'Before any chip exists, a logic gate is just an arrangement of switches controlling whether current reaches a bulb/wire. Put two switches in series (one after the other) and electricity only flows if Switch A AND Switch B are closed -> that is an AND gate.',
          'Put two switches in parallel (side by side branches) and electricity flows if Switch A OR Switch B (or both) are closed -> that is an OR gate. Put a switch or transistor that shorts/pulls the output low when input is high -> that is NOT.',
          'A Truth Table is the complete contract of any gate: it lists all 2^n input combinations (for n inputs) on the left and the exact output (0 or 1) on the right.'
        ],
        analogyTitle: 'Two Security Guards vs Two Doors',
        analogyBody:
          'AND gate = two locked doors in one hallway (series): you must unlock BOTH to pass. OR gate = two parallel doors into a room: opening EITHER door lets you in. Truth table = the master test log checking every possible Open/Closed combination.',
        stepByStep: [
          'Series switches -> Output is 1 only when BOTH switches are 1 (AND).',
          'Parallel switches -> Output is 1 when AT LEAST ONE switch is 1 (OR).',
          'To build a truth table for n inputs: create 2^n rows, alternating LSB (0,1,0,1...), middle bit (0,0,1,1...), MSB (0,0,0,0,1,1,1,1...).',
          'Read out rows where Output = 1 to synthesize the Boolean expression (Sum of Products / minterms).'
        ],
      },
      keyTakeaways: [
        'n input variables always produce 2^n truth table rows (2 inputs = 4 rows, 3 inputs = 8 rows, 4 inputs = 16 rows).',
        'Real-world design flow (Session 4): Problem statement -> Identify inputs/outputs -> Build Truth Table -> Extract Boolean Expression -> Simplify with Boolean laws -> Build/write HDL.',
        'XOR outputs 1 when inputs are DIFFERENT (A != B); XNOR outputs 1 when inputs are EQUAL.',
      ],
      formulasOrSnippets: [
        {
          label: 'All 7 Basic Gates Truth Table',
          language: 'table',
          content:
`A | B | AND | OR | NAND | NOR | XOR | XNOR | NOT(A)
--+---+-----+----+------+-----+-----+------+-------
0 | 0 |  0  | 0  |  1   |  1  |  0  |  1   |   1
0 | 1 |  0  | 1  |  1   |  0  |  1  |  0   |   1
1 | 0 |  0  | 1  |  1   |  0  |  1  |  0   |   0
1 | 1 |  1  | 1  |  0   |  0  |  0  |  1   |   0`,
        },
      ],
      workedExamples: [
        {
          title: 'Smart Door Lock Alarm (Session 4 Application)',
          problem:
            'Design the truth table & Boolean expression for an alarm F that rings (1) when the door is open (D=1) AND either it is night (N=1) OR the system is armed (A=1).',
          steps: [
            'Inputs: D (Door open), N (Night), A (Armed). Total rows = 2^3 = 8.',
            'Condition in words: F = 1 when D=1 AND (N=1 OR A=1).',
            'Rows where F=1: (D,N,A) = (1,0,1), (1,1,0), (1,1,1).',
            'Boolean expression directly from problem: F = D · (N + A).',
          ],
          finalAnswer: 'F = D·(N + A) (active for rows 5, 6, 7 in 0-indexed binary)',
        },
      ],
      examTips40: [
        'In 2-mark truth-table questions, always order rows cleanly in ascending binary (00, 01, 10, 11) so graders check outputs effortlessly.',
        'Note the difference between transistor switches (microsecond/nanosecond solid-state switching) and mechanical relays (slow, noisy, wearing contacts).',
      ],
      commonTraps: [
        'Confusing NAND (NOT of AND: only 0 when A=1,B=1) with NOR (only 1 when A=0,B=0).',
        'Writing XOR as "either A or B" instead of "A and B differ" — for 3 inputs, A XOR B XOR C is ODD parity (1 when odd number of 1s).',
      ],
      selfCheck: [
        {
          id: '1-2-q1',
          prompt: 'How many rows does a truth table have for a 4-input circuit, and how is AND modeled with physical switches?',
          answer: '2^4 = 16 rows. An AND gate is modeled by two switches connected in series so current flows only if both switches are closed.',
          reasoning: 'Each binary input doubles the combinations (2^n). Series switches multiply conditions.',
          marks: 2,
        },
        {
          id: '1-2-q2',
          prompt: 'What is the output of a 3-input XOR gate when inputs are A=1, B=1, C=1?',
          options: ['0', '1'],
          answer: '1',
          reasoning: '(1 XOR 1) XOR 1 = 0 XOR 1 = 1. Multi-input XOR acts as an odd-parity detector.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch1-nand-universality',
      chapterId: 1,
      code: '1.3',
      title: 'NAND Universality & Functional Completeness',
      estimatedMinutes: 15,
      syllabusTags: ['NAND universality', 'Functional completeness', 'Gates from NAND', 'Minimum NAND counts'],
      sourceRefs: ['Revision_Unit1.pdf', 'N2T HDL Unit 1 and 2.pdf', 'Question_bank_Unit1.pdf', 'Book Ch. 1'],
      simpleExplanation: {
        hook: 'Why is this entire course called "From NAND to Tetris" instead of "From AND/OR/NOT to Tetris"?',
        paragraphs: [
          'A gate set is "functionally complete" (universal) if you can construct ANY possible Boolean function—and therefore an entire CPU and computer—using nothing else. Both {NAND} alone and {NOR} alone are universal!',
          'Why? Because if you can build NOT, AND, and OR out of NAND, you can build every Boolean expression (every truth table can be written with AND, OR, NOT). And building NOT, AND, OR from NAND takes only 1 to 3 NAND gates.',
          'Why does hardware love NAND in real CMOS chips? A NAND gate uses fewer transistors and switches faster than an AND gate (which actually needs a NAND followed by a NOT!).'
        ],
        analogyTitle: 'LEGO 1x2 Brick Analogy',
        analogyBody:
          'Imagine owning only one shape of LEGO brick (NAND) that can snap together to mimic every specialized piece: tie its two inputs together and it acts like a NOT inverter; invert a NAND output and it acts like AND; invert both inputs into a NAND (De Morgan) and it acts like OR!',
        stepByStep: [
          'NOT(a) = Nand(a, a) -> 1 NAND gate.',
          'AND(a, b) = Not(Nand(a, b)) = Nand(Nand(a, b), Nand(a, b)) -> 2 NAND gates.',
          'OR(a, b) = Nand(Not(a), Not(b)) = Nand(Nand(a,a), Nand(b,b)) -> 3 NAND gates (by De Morgan: ~(a·b)\' -> ~(~a · ~b) = a + b).',
          'XOR(a, b) using minimum NAND gates -> 4 NAND gates! (w1 = Nand(a,b); w2 = Nand(a,w1); w3 = Nand(b,w1); out = Nand(w2,w3)).',
        ],
      },
      keyTakeaways: [
        'NAND gate counts MUST-MEMORIZE for exams: NOT = 1, AND = 2, OR = 3, XOR = 4, MUX = 4.',
        'Both NAND and NOR are universal gates; {AND, OR} without NOT is NOT universal.',
        'In Nand2Tetris, Nand is primitive (built-in); every other chip (Not -> And -> Or -> Xor -> Mux -> ALU -> CPU) rests hierarchically on Nand.',
      ],
      formulasOrSnippets: [
        {
          label: 'Canonical 4-NAND XOR & Standard NAND Constructions',
          language: 'hdl',
          content:
`// NOT (1 NAND):   Nand(a=in, b=in, out=out);
// AND (2 NANDs):  Nand(a=a, b=b, out=w); Nand(a=w, b=w, out=out);
// OR  (3 NANDs):  Nand(a=a, b=a, out=na); Nand(a=b, b=b, out=nb); Nand(a=na, b=nb, out=out);

// Minimal 4-NAND XOR:
Nand(a=a, b=b, out=w1);
Nand(a=a, b=w1, out=w2);
Nand(a=b, b=w1, out=w3);
Nand(a=w2, b=w3, out=out);`,
        },
      ],
      workedExamples: [
        {
          title: 'Prove OR = Nand(Nand(a,a), Nand(b,b)) algebraically',
          problem: 'Show mathematically why 3 NAND gates compute A OR B.',
          steps: [
            'First gate: X = Nand(a, a) = (a · a)\' = a\'.',
            'Second gate: Y = Nand(b, b) = (b · b)\' = b\'.',
            'Third gate: Z = Nand(X, Y) = (a\' · b\')\'.',
            'Apply De Morgan\'s Theorem: (a\' · b\')\' = (a\')\' + (b\')\' = a + b = OR(a, b).',
          ],
          finalAnswer: 'Z = a + b (3 NAND gates total)',
        },
      ],
      examTips40: [
        'Long questions often ask: "Prove NAND is universal by building NOT, AND, OR, XOR using NAND only + show minimum gate counts." Write BOTH Boolean proof + HDL/diagram.',
        'Know the 4-NAND XOR construction! Building XOR naively as (a AND ~b) OR (~a AND b) uses 5–9 NANDs, while the clever shared-NAND trick uses only 4.',
      ],
      commonTraps: [
        'Writing a 5-gate XOR when asked for the *minimum* NAND implementation (minimum is 4).',
        'Claiming AND/OR alone are universal — without NOT you can never invert 1 to 0 when all inputs are 1.',
      ],
      selfCheck: [
        {
          id: '1-3-q1',
          prompt: 'What are the minimum NAND gate counts to implement NOT, AND, OR, and XOR?',
          answer: 'NOT = 1, AND = 2, OR = 3, XOR = 4.',
          reasoning: 'NOT ties both inputs of 1 NAND; AND inverts 1 NAND (2); OR inverts both inputs first (3); optimal XOR shares Nand(a,b) across two branches (4).',
          marks: 2,
        },
        {
          id: '1-3-q2',
          prompt: 'Is the set {AND, OR} functionally complete? Why or why not?',
          answer: 'No. Neither AND nor OR can turn all-1 inputs into 0 (they are monotone functions), so NOT cannot be built.',
          reasoning: 'If all inputs are 1, any network of only AND and OR gates always outputs 1.',
          marks: 2,
        },
      ],
    },
    {
      id: 'ch1-boolean-algebra',
      chapterId: 1,
      code: '1.4',
      title: 'Boolean Algebra Laws, Simplification & Canonical Form',
      estimatedMinutes: 18,
      syllabusTags: ['Boolean laws', 'De Morgan', 'Canonical representation', 'Simplification vs K-Maps'],
      sourceRefs: ['Session3.pdf', 'Session5.pdf', 'Question_bank_Unit1.pdf', 'Book Ch. 1'],
      simpleExplanation: {
        hook: 'Why simplify Boolean expressions if a naive circuit already works?',
        paragraphs: [
          'Every extra operator (+, ·, \') in a Boolean formula costs real silicon area, power, and propagation delay. Boolean algebra gives us algebraic rules—like ordinary algebra, plus awesome superpowers like Idempotence (A+A=A) and Absorption (A + A·B = A)—to shrink big formulas into small, fast circuits.',
          'What if you are given ONLY a truth table with no formula? Use Canonical Representation (Sum of Minterms / SOP): look only at the rows where output = 1, write an AND-term for each row (unbarred variable if 1, barred variable if 0), and OR all those rows together!',
          'Why don\'t Nand2Tetris notes use Karnaugh Maps (K-Maps) for big chips? As Session3.pdf points out, K-Maps become impractical beyond 4–5 variables and do not match modern scalable HDL synthesis workflows.'
        ],
        analogyTitle: 'Packing a Suitcase with Boolean Laws',
        analogyBody:
          'Canonical SOP is tossing every single item where output=1 into your bag—guaranteed to work for ANY truth table, even if bulky. Boolean simplification (Absorption, Factoring, De Morgan) folds those items so half the redundant clothes fit into one tiny pocket.',
        stepByStep: [
          'Double Negation & Complement: A\'\' = A, A + A\' = 1, A · A\' = 0.',
          'Identity & Null: A + 0 = A, A · 1 = A, A + 1 = 1, A · 0 = 0.',
          'Idempotent: A + A = A, A · A = A.',
          'Absorption: A + A·B = A, and A·(A + B) = A (also A + A\'·B = A + B).',
          'De Morgan\'s Laws ("Break the line, change the sign"): (A + B)\' = A\' · B\', and (A · B)\' = A\' + B\'.',
        ],
      },
      keyTakeaways: [
        'Canonical Synthesis (Book Ch. 1): Any Boolean function of n variables can be synthesized directly from its truth table by OR-ing the minterms where f = 1.',
        'Distributive Law #2 (unusual in normal algebra!): A + (B · C) = (A + B) · (A + C).',
        'A + A\'·B simplifies to A + B (proved via Distributivity: (A + A\')·(A + B) = 1·(A + B) = A + B).',
        'De Morgan turns inverted ORs into ANDs of complements and inverted ANDs into ORs of complements—used inside ALU negation and NAND conversion.',
      ],
      formulasOrSnippets: [
        {
          label: 'Complete Boolean Algebra Laws Cheat Sheet (Session3.pdf)',
          language: 'formula',
          content:
`Identity     : A + 0 = A          | A · 1 = A
Null         : A + 1 = 1          | A · 0 = 0
Idempotent   : A + A = A          | A · A = A
Complement   : A + A' = 1         | A · A' = 0
Involution   : (A')' = A
Absorption   : A + A·B = A        | A · (A + B) = A
Absorption 2 : A + A'·B = A + B   | A · (A' + B) = A·B
Distributive : A·(B+C) = A·B+A·C  | A + (B·C) = (A+B)·(A+C)
De Morgan    : (A + B)' = A' · B' | (A · B)' = A' + B'`,
        },
      ],
      workedExamples: [
        {
          title: 'Simplify F = (A + B)·(A + B\')',
          problem: 'Reduce F = (A + B)·(A + B\') step-by-step naming each law.',
          steps: [
            'Expand using Distributive Law: F = A·A + A·B\' + B·A + B·B\'.',
            'Idempotent (A·A = A) and Complement (B·B\' = 0): F = A + A·B\' + A·B + 0.',
            'Factor A: F = A·(1 + B\' + B).',
            'Null law (1 + anything = 1): F = A · 1 = A.',
          ],
          finalAnswer: 'F = A',
        },
        {
          title: 'Simplify Y = A·B + A·B\' + A\'·B',
          problem: 'Simplify Y and verify by logic.',
          steps: [
            'Factor A from first two terms: Y = A·(B + B\') + A\'·B.',
            'Complement (B + B\' = 1): Y = A·1 + A\'·B = A + A\'·B.',
            'Apply Absorption 2 (A + A\'·B = A + B): Y = A + B.',
          ],
          finalAnswer: 'Y = A + B (just 1 OR gate instead of 5 gates!)',
        },
      ],
      examTips40: [
        'In 40/40 answers, ALWAYS write the law name next to every simplification line (e.g. "[De Morgan]", "[Absorption]") — examiners award step marks per named law.',
        'If asked why Hack/N2T doesn\'t rely on K-Maps (Question Bank Q5/Q15): mention K-Maps don\'t scale well past 4–5 variables and HDL synthesis tools perform algebraic/heuristic minimization automatically.',
      ],
      commonTraps: [
        'Forgetting to flip AND <-> OR when applying De Morgan: (A·B)\' is A\' + B\', NOT A\'·B\'.',
        'Applying ordinary arithmetic wrongly to A + B·C: in Boolean algebra A + (B·C) DOES distribute into (A+B)·(A+C)!',
      ],
      selfCheck: [
        {
          id: '1-4-q1',
          prompt: 'Simplify F = (A · B)\' + A using Boolean laws.',
          answer: '1',
          reasoning: 'By De Morgan, (A·B)\' = A\' + B\'. Then (A\' + B\') + A = (A + A\') + B\' = 1 + B\' = 1 (Complement + Null law).',
          marks: 2,
        },
        {
          id: '1-4-q2',
          prompt: 'Derive the canonical Sum-of-Minterms expression for 2-input XOR (f=1 at rows 01 and 10).',
          answer: "f(a,b) = a'·b + a·b'",
          reasoning: 'Row 01 gives a\'·b; Row 10 gives a·b\'. OR them together to form the canonical representation.',
          marks: 2,
        },
      ],
    },
    {
      id: 'ch1-bitwise-programming',
      chapterId: 1,
      code: '1.5',
      title: 'Bitwise Logic in Programming & Hardware Mapping',
      estimatedMinutes: 12,
      syllabusTags: ['Bitwise vs Logical ops', 'Bitmasking', 'Set/Clear/Toggle bits', 'Unix permissions'],
      sourceRefs: ['Session7.pdf', 'Revision_Unit1.pdf', 'Question_bank_Unit1.pdf'],
      simpleExplanation: {
        hook: 'Why do C and Python have BOTH & and && (and vs &)? What actually happens on hardware wires?',
        paragraphs: [
          'Logical operators (Python `and`/`or`/`not`, C `&&`/`||`/`!`) ask a single whole-value question: is the variable True (non-zero) or False (zero)? They short-circuit and give one boolean result.',
          'Bitwise operators (`&`, `|`, `^`, `~`, `<<`, `>>`) work on ALL 16 or 32 bits in parallel at once! Literally, each bit position runs through its own physical AND/OR/XOR/NOT gate simultaneously in a single clock cycle.',
          'Because bitwise operations act per-bit without disturbing neighbors, programmers use "bitmasks" to check, turn ON, turn OFF, or flip single hardware flags—like LED registers or Unix file permissions (`r=4, w=2, x=1`).'
        ],
        analogyTitle: 'Light Switch Panel Analogy',
        analogyBody:
          'A bitmask is a cardboard stencil placed over a row of 8 light switches. AND (`& mask`) checks or forces specific switches OFF; OR (`| mask`) forces specific switches ON without touching the rest; XOR (`^ mask`) flips only the switches cut out in the stencil.',
        stepByStep: [
          'Check bit k (is even/odd if k=0): `(x & (1 << k)) != 0` (so `n & 1` checks LSB: 1 = odd, 0 = even).',
          'Set (turn ON) bit k: `x | (1 << k)`.',
          'Clear (turn OFF) bit k: `x & ~(1 << k)`.',
          'Toggle (flip) bit k: `x ^ (1 << k)`.',
          'Multiply/divide unsigned by 2^k: `x << k` (left shift) / `x >> k` (right shift).',
        ],
      },
      keyTakeaways: [
        'Logical (`and`, `or`, `&&`, `||`) evaluates truthiness and short-circuits; Bitwise (`&`, `|`, `^`, `~`) operates independently on every bit.',
        'Hardware mapping: `And16` implements `&`, `Or16` implements `|`, `Not16` implements `~`, and `Xor16` implements `^`.',
        'Unix permissions: `READ=4 (100₂)`, `WRITE=2 (010₂)`, `EXEC=1 (001₂)`. `READ | WRITE = 6 (110₂)`; checking write access uses `perms & WRITE`.',
      ],
      formulasOrSnippets: [
        {
          label: 'Four Golden Bitmask Idioms (Python / C)',
          language: 'python',
          content:
`READ, WRITE, EXEC = 4, 2, 1     # 0b100, 0b010, 0b001
perms = READ | WRITE           # 0b110 = 6 (Set bits)
has_write = (perms & WRITE) != 0  # Test bit -> True
perms = perms & ~WRITE         # Clear WRITE bit -> 0b100 (4)
perms = perms ^ EXEC           # Toggle EXEC bit -> 0b101 (5)
is_odd = (n & 1) == 1          # Fast even/odd check`,
        },
      ],
      workedExamples: [
        {
          title: 'Modify Specific Flags in an 8-bit Control Register',
          problem: 'Given `reg = 0b1010_0110` (0xA6): (a) Set bit 0, (b) Clear bit 5, (c) Toggle bit 2.',
          steps: [
            '(a) Set bit 0: 1010_0110 | 0000_0001 = 1010_0111.',
            '(b) Clear bit 5: mask ~(1<<5) = ~0010_0000 = 1101_1111. Then 1010_0111 & 1101_1111 = 1000_0111.',
            '(c) Toggle bit 2: 1000_0111 ^ 0000_0100 = 1000_0011.',
          ],
          finalAnswer: '0b1000_0011 (0x83)',
        },
      ],
      examTips40: [
        'Expect a 2M question contrasting Logical vs Bitwise (`5 & 3` = `1`, whereas `5 and 3` in Python returns `3` / True in C)!',
        'Remember Python has infinite-precision ints, so `~5` evaluates to `-6` (because `~x = -(x + 1)`), whereas in 16-bit Hack `~5` is `65530` (unsigned) or `-6` (signed).',
      ],
      commonTraps: [
        'Using `~mask` blindly in Python without masking `& 0xFFFF` if you want an unsigned 16-bit view.',
        'Confusing `&&` (logical) with `&` (bitwise) — e.g. `6 && 1 = 1 (True)`, while `6 & 1 = 0`!',
      ],
      selfCheck: [
        {
          id: '1-5-q1',
          prompt: 'Evaluate `12 & 10`, `12 | 10`, and `12 ^ 10`.',
          answer: '12 & 10 = 8, 12 | 10 = 14, 12 ^ 10 = 6',
          reasoning: '12 = 1100₂, 10 = 1010₂. AND = 1000₂ (8), OR = 1110₂ (14), XOR = 0110₂ (6).',
          marks: 2,
        },
        {
          id: '1-5-q2',
          prompt: 'Which expression clears bit 3 of integer `x` without changing any other bit?',
          options: ['x & ~(1 << 3)', 'x | ~(1 << 3)', 'x ^ (1 << 3)', 'x & (1 << 3)'],
          answer: 'x & ~(1 << 3)',
          reasoning: '~(1 << 3) creates 1s everywhere except a 0 at bit 3; AND-ing preserves all other bits and forces bit 3 to 0.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch1-hdl-testing',
      chapterId: 1,
      code: '1.6',
      title: 'Nand2Tetris HDL Syntax, Multi-Bit Busses & Test Scripts',
      estimatedMinutes: 15,
      syllabusTags: ['HDL structure', 'Multi-bit busses', 'Sub-bussing', '.tst/.cmp verification'],
      sourceRefs: ['Session6.pdf', 'Session8.pdf', 'Appendix A & B', 'Book Ch. 1'],
      simpleExplanation: {
        hook: 'Is HDL a programming language like Python that runs line by line from top to bottom?',
        paragraphs: [
          'NO! This is the #1 mental shift in Hardware Description Language (HDL). Python executes sequentially over time; HDL describes physical wires soldered between chips. Changing the order of lines in `PARTS:` does NOT change the circuit—everything connects simultaneously!',
          'Every `.hdl` file has two parts: the **Interface** (`CHIP`, `IN`, `OUT`) which acts like the black-box pins you can plug into, and the **Implementation** (`PARTS:`) which wires smaller chips together.',
          'To test chips without guessing, Nand2Tetris uses automated `.tst` scripts (Hardware Simulator scripts) that feed inputs (`set`), evaluate combinational logic (`eval`), log columns (`output`), and diff your `.out` file against the golden `.cmp` compare file!'
        ],
        analogyTitle: 'Blueprint vs Recipe',
        analogyBody:
          'Python is a cooking recipe ("first chop onions, then boil water"). HDL is an electrical wiring diagram ("connect pin A of socket 1 to wire w1, and wire w1 to pin B of socket 2"). Soldering two wires in reverse order still builds the exact same board.',
        stepByStep: [
          'Chip Header: `CHIP Name { IN pin1, pin2[16]; OUT out[16]; PARTS: ... }` (only built-in/project `.hdl` chips allowed).',
          'Multi-bit bus indexing is right-to-left LSB=0: `a[0]` is LSB, `a[15]` is MSB.',
          'Sub-bussing ONLY works on interface pins (`IN`/`OUT`)—you CANNOT write `w[0..3]` on an internal wire! Instead extract sub-busses directly at a chip output pin: `SomeChip(..., out[0..7]=lowByte, out[8..15]=highByte);`.',
          'Special constant busses: `true` (all 1s) and `false` (all 0s), regardless of pin width (1-bit or 16-bit!).',
        ],
      },
      keyTakeaways: [
        'Order of statements inside `PARTS:` does not matter because HDL is declarative/structural, not sequential.',
        'Internal pins (wires created inside `PARTS:`) are inferred automatically—never declare them in `IN`/`OUT`, and NEVER sub-bus an internal pin.',
        'An `OUT` pin can be connected multiple times (split to `out=out, out[15]=ng`) if you need to read a value you are also outputting!',
        'Verification workflow: `.hdl` (design) + `.tst` (test driver: `load`, `set`, `eval`, `output;`) -> generates `.out` -> compared line-for-line against `.cmp`.',
      ],
      formulasOrSnippets: [
        {
          label: 'Legal vs Illegal HDL Wiring Patterns (Appendix A)',
          language: 'hdl',
          content:
`// ILLEGAL: sub-bussing an internal wire 'temp'
// Add16(a=x, b=y, out=temp);
// Or8Way(in=temp[0..7], out=low);   <-- SYNTAX ERROR!

// LEGAL: split directly at the chip's OUT pin!
Add16(a=x, b=y, out=out, out[0..7]=lowHalf, out[15]=signBit);
Or8Way(in=lowHalf, out=lowZero);

// LEGAL constants: 'true' / 'false' match ANY bus width
Mux16(a=x, b=false, sel=zx, out=x1);  // false = 16 zeros!`,
        },
      ],
      workedExamples: [
        {
          title: 'Fix 3 Common HDL Bugs in a Student Snippet (Session 8)',
          problem:
            'Spot and fix the errors in:\n`CHIP Buggy { IN a[16], sel; OUT out[16]; PARTS: Not(in=sel, out=nsel); And16(a=a, b=nsel, out=w); Mux16(a=w[0..15], b=false, sel=sel, out=out); }`',
          steps: [
            'Bug 1 (Width mismatch): `And16` pin `b` expects a 16-bit bus, but `nsel` is a 1-bit wire (`Not` produces 1 bit).',
            'Bug 2 (Sub-bussing internal wire): `w[0..15]` tries to sub-bus an internal pin `w`, which N2T HDL forbids (`a=w` would be legal if `w` were 16-bit).',
            'Bug 3 (Semantics): `a=true`/`b=false` wiring—cleanest fix matches bus widths properly or uses `Mux16` directly.',
          ],
          finalAnswer: 'Never connect a 1-bit wire to a 16-bit pin, and never write `[i..j]` on an internal wire.',
        },
      ],
      examTips40: [
        'In HDL writing questions, check EVERY single semicolon `;`, parentheses `( )`, and pin name match (`in`, `a`, `b`, `sel`, `out`)—missing `;` or wrong pin name loses easy marks.',
        'If you need to inspect an output inside the same chip (like `zr` and `ng` inside `ALU`), split it right at the output pin: `out=out, out[0..7]=low, out[8..15]=high, out[15]=ng`.',
      ],
      commonTraps: [
        'Trying to write `w[0..7]` on an internal wire instead of slicing on the chip\'s `OUT` port.',
        'Using `Mux(a=..., b=..., sel=..., out=...)` on 16-bit signals instead of `Mux16`.',
        'Assuming statements in `PARTS:` execute top-to-bottom like Python.',
      ],
      selfCheck: [
        {
          id: '1-6-q1',
          prompt: 'Why is `Foo(in=w[0..7], out=y)` illegal in Nand2Tetris HDL if `w` is an internal wire?',
          answer: 'Nand2Tetris HDL only permits sub-bussing on interface pins (IN and OUT of chips), never on internal wires.',
          reasoning: 'Slice the signal into an 8-bit internal wire at the upstream chip\'s output pin (e.g., `Prev(..., out[0..7]=wLow)`), then pass `in=wLow`.',
          marks: 2,
        },
        {
          id: '1-6-q2',
          prompt: 'Does swapping two lines in `PARTS:` change how a Nand2Tetris chip behaves?',
          options: ['No, HDL parts operate in parallel as physical connections', 'Yes, the simulator runs PARTS sequentially top-to-bottom'],
          answer: 'No, HDL parts operate in parallel as physical connections',
          reasoning: 'HDL describes structural connections, not sequential code.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch1-gates-mux-dmux',
      chapterId: 1,
      code: '1.7',
      title: 'Elementary, Multi-Bit & Multi-Way Gates + Mux / DMux',
      estimatedMinutes: 20,
      syllabusTags: ['Elementary gates', 'Not16/And16/Or16/Mux16', 'Or8Way', 'Mux4Way16/Mux8Way16', 'DMux/DMux4Way/DMux8Way'],
      sourceRefs: ['Session8.pdf', 'Session9.pdf', 'N2T HDL Unit 1 and 2.pdf', 'Book Ch. 1'],
      missingNoteFlag:
        'Note: Session9.pdf shows 1-bit Mux4Way diagrams, whereas N2T HDL Unit 1 and 2.pdf and the textbook define 16-bit Mux4Way16 and Mux8Way16.',
      simpleExplanation: {
        hook: 'How do you pick one cable out of eight (like switching TV channels), or route one wire to eight different destinations?',
        paragraphs: [
          'Once we have `Not`, `And`, `Or`, and `Xor`, scaling them to 16 bits (`Not16`, `And16`, `Or16`, `Mux16`) just duplicates the gate 16 times side-by-side (`i = 0..15`), completely independently. `Or8Way` collapses 8 bits down into 1 bit using a cascade of 7 `Or` gates (`out = in[0] + in[1] + ... + in[7]`)—super useful for checking "is this byte zero?".',
          'A **Multiplexer (`Mux`)** is a digital **selector switch**: it takes multiple data inputs (`a, b`) and uses control pin `sel` to let ONE of them pass to `out`. Equation: `out = (a · sel\') + (b · sel)`. When `sel=0`, `out=a`; when `sel=1`, `out=b`.',
          'A **Demultiplexer (`DMux`)** is the exact opposite—a **distributor**: it takes ONE input `in` and sends it to EITHER `a` (if `sel=0`) OR `b` (if `sel=1`), while forcing the other output to 0. Multi-way versions (`Mux4Way16`, `Mux8Way16`, `DMux4Way`, `DMux8Way`) simply stack 2-way `Mux16`/`DMux` chips into binary trees controlled by multi-bit selectors `sel[2]` or `sel[3]`!'
        ],
        analogyTitle: 'Train Track Switch vs Railroad Dispatcher',
        analogyBody:
          'Mux = two incoming tracks merging onto ONE main line (`sel` picks Track A or Track B). DMux = ONE incoming train splitting onto Track A or Track B (`sel` steers the train, leaving the unchosen track empty = 0).',
        stepByStep: [
          '1-bit Mux formula: `Mux(a,b,sel) = (~sel AND a) OR (sel AND b)` -> uses Not(1) + And(2) + Or(1).',
          '1-bit DMux formulas: `a = in AND (~sel)`, `b = in AND sel` -> uses Not(1) + And(2).',
          'Tree rule for `Mux4Way16(a,b,c,d, sel[2])`: Look closely at bit indexing! In `sel[0..1]`, `sel[0]` is LSB and `sel[1]` is MSB: `00->a, 01->b, 10->c, 11->d`. So `sel[0]` chooses `(a vs b)` and `(c vs d)`, then `sel[1]` chooses between those two winners!',
          'Tree rule for `DMux4Way(in, sel[2])`: Route FIRST on MSB `sel[1]` (splitting `{a,b}` vs `{c,d}`), then route each half on LSB `sel[0]`!',
        ],
      },
      keyTakeaways: [
        'Mux4Way16 selector mapping (`sel[1]sel[0]`): `00 -> a`, `01 -> b`, `10 -> c`, `11 -> d`.',
        'Why MSB `sel[1]` splits top vs bottom in `DMux4Way`, while in `Mux4Way16` you can pair `(a,b)` on `sel[0]` first then merge on `sel[1]`!',
        '`Or8Way` outputs `0` ONLY when ALL 8 bits are `0`; two `Or8Way` + one `Or` + one `Not` make the ALU\'s `zr` (is-zero) detector.',
        '2^k inputs require k selector bits (4-way -> 2 sel bits, 8-way -> 3 sel bits).',
      ],
      formulasOrSnippets: [
        {
          label: 'Official Unit 1 HDL: Mux, DMux, Mux4Way16, DMux8Way (N2T HDL Unit 1 and 2.pdf)',
          language: 'hdl',
          content:
`// Mux(a, b, sel) -> out = (~sel & a) | (sel & b)
CHIP Mux {
    IN a, b, sel; OUT out;
    PARTS:
    Not(in=sel, out=nsel);
    And(a=a, b=nsel, out=w1);
    And(a=b, b=sel, out=w2);
    Or(a=w1, b=w2, out=out);
}

// DMux(in, sel) -> {a, b} = {in,0} if sel==0 else {0,in}
CHIP DMux {
    IN in, sel; OUT a, b;
    PARTS:
    Not(in=sel, out=nsel);
    And(a=in, b=nsel, out=a);
    And(a=in, b=sel, out=b);
}

// Mux4Way16: sel[0] picks within pairs, sel[1] picks which pair
CHIP Mux4Way16 {
    IN a[16], b[16], c[16], d[16], sel[2]; OUT out[16];
    PARTS:
    Mux16(a=a, b=b, sel=sel[0], out=ab);
    Mux16(a=c, b=d, sel=sel[0], out=cd);
    Mux16(a=ab, b=cd, sel=sel[1], out=out);
}

// DMux8Way: MSB sel[2] splits 0..3 vs 4..7 first!
CHIP DMux8Way {
    IN in, sel[3]; OUT a, b, c, d, e, f, g, h;
    PARTS:
    DMux(in=in, sel=sel[2], out=abcd, out=efgh); // careful: out=abcd on a, out=efgh on b!
    // Actual DMux pins are a=abcd, b=efgh:
    // DMux(in=in, sel=sel[2], a=abcd, b=efgh);
    // DMux4Way(in=abcd, sel=sel[0..1], a=a, b=b, c=c, d=d);
    // DMux4Way(in=efgh, sel=sel[0..1], a=e, b=f, c=g, d=h);
}`,
        },
      ],
      workedExamples: [
        {
          title: 'Write Complete Correct HDL for DMux4Way',
          problem: 'Implement `DMux4Way(in, sel[2]) -> a, b, c, d` using 2-way `DMux` chips.',
          steps: [
            'Notice `sel = sel[1] sel[0]`: when `sel[1]=0` (`00` or `01`), output goes to `a` or `b`. When `sel[1]=1` (`10` or `11`), output goes to `c` or `d`.',
            'Stage 1: `DMux(in=in, sel=sel[1], a=ab, b=cd);` splits top vs bottom half.',
            'Stage 2a: `DMux(in=ab, sel=sel[0], a=a, b=b);` splits `00` vs `01`.',
            'Stage 2b: `DMux(in=cd, sel=sel[0], a=c, b=d);` splits `10` vs `11`.',
          ],
          finalAnswer: '3 DMux chips in a 2-level binary tree (MSB first, then LSB).',
        },
      ],
      examTips40: [
        'MOST COMMON HDL EXAM TRAP: Swapping `sel[0]` and `sel[1]`! Remember `sel=01` in binary means `sel[1]=0, sel[0]=1`, which MUST select `b` (index 1), NOT `c` (index 2).',
        'Check `DMux` pin names! Its outputs are named `a` and `b` (`DMux(in=in, sel=sel[1], a=ab, b=cd)`), NOT `out=`.',
      ],
      commonTraps: [
        'Using `sel[0]` first in `DMux4Way` — that makes `sel=01` (`sel[1]=0, sel[0]=1`) route to `c` instead of `b`!',
        'Forgetting `DMux` outputs `0` on the unselected pins (critical for `RAM8` load signals!).',
      ],
      selfCheck: [
        {
          id: '1-7-q1',
          prompt: 'In `Mux4Way16(a=A, b=B, c=C, d=D, sel=sel)`, if `sel[1]=1` and `sel[0]=0`, which input goes to `out`?',
          options: ['c', 'b', 'a', 'd'],
          answer: 'c',
          reasoning: 'sel[1]sel[0] = 10₂ = 2 -> index 2 -> c (0=a, 1=b, 2=c, 3=d).',
          marks: 1,
        },
        {
          id: '1-7-q2',
          prompt: 'How many 2-way `Mux16` chips are needed to build `Mux8Way16`?',
          answer: '7 Mux16 chips (or 2 Mux4Way16 + 1 Mux16).',
          reasoning: 'Layer 1: 4 Mux16s on sel[0]; Layer 2: 2 Mux16s on sel[1]; Layer 3: 1 Mux16 on sel[2]. Total = 4 + 2 + 1 = 7.',
          marks: 2,
        },
      ],
    },
    {
      id: 'ch1-adders-overflow',
      chapterId: 1,
      code: '1.8',
      title: 'Half Adder, Full Adder, Inc16 & 16-bit Ripple-Carry Adder',
      estimatedMinutes: 18,
      syllabusTags: ['HalfAdder', 'FullAdder', 'Add16', 'Inc16', 'Ripple-Carry delay', 'Signed overflow C15 XOR C16'],
      sourceRefs: ['Session10.pdf', 'Session11.pdf', 'N2T HDL Unit 1 and 2.pdf', 'Book Ch. 2'],
      simpleExplanation: {
        hook: 'How do 16 dumb logic gates learn to add huge numbers like 12,345 + 6,789?',
        paragraphs: [
          'Think of elementary school column addition: you start at the rightmost column (two digits: `a + b`), write down the `sum`, and pass the `carry` left into the next column. Every column AFTER the first has THREE bits to add: `a`, `b`, AND incoming `c` (carry-in).',
          'So we need two tiny chips: a **Half Adder** (adds 2 bits `a, b` -> `sum, carry`) and a **Full Adder** (adds 3 bits `a, b, c` -> `sum, carry`, easily built from 2 Half Adders + 1 OR gate!).',
          'Chaining 16 Full Adders side-by-side—wiring each column\'s `carry` into the next column\'s `c`—creates `Add16` (a 16-bit **Ripple-Carry Adder**). Why "ripple"? Because bit 15 has to wait for carry 0 -> 1 -> 2 -> ... -> 14 to ripple all the way up!'
        ],
        analogyTitle: 'Bucket Brigade Down a 16-Person Line',
        analogyBody:
          'Imagine 16 people standing in a row adding column digits. Person 15 holds the final bits ready, yet cannot raise their hand with the right answer until the carry note passes hand-to-hand from Person 0 all the way down the line (`T_total = n × T_FA`).',
        stepByStep: [
          'HalfAdder(a, b): `sum = Xor(a, b)`, `carry = And(a, b)`.',
          'FullAdder(a, b, c): HA1 adds `(a, b)` -> `(s1, c1)`; HA2 adds `(s1, c)` -> `(sum, c2)`; `carry = Or(c1, c2)`. (Algebraically: `sum = a ⊕ b ⊕ c`, `carry = a·b + c·(a ⊕ b)`).',
          'Add16(a[16], b[16]): Column 0 can use HalfAdder (or FullAdder with `c=false`); Columns 1..15 use FullAdder (`c=c_prev`); final `c16` is silently dropped in Hack `Add16`.',
          'Inc16(in[16]): Adds 1 using `Add16(a=in, b[0]=true, b[1..15]=false, out=out)`! (Or HalfAdder on bit 0 propagating carry left).',
        ],
      },
      keyTakeaways: [
        'Half Adder equations: `sum = a ⊕ b`, `carry = a · b`.',
        'Full Adder equations: `sum = a ⊕ b ⊕ c`, `carry = (a·b) + (b·c) + (a·c)` (equivalently `a·b + c·(a ⊕ b)`).',
        '16-bit Ripple-Carry total delay: `T_total = 16 × T_FA` (or `n × T_FA` for n bits) — linear O(n) delay.',
        'Signed 2\'s Complement Overflow formula (Session 11): `Overflow = C15 ⊕ C16` (carry INTO MSB XOR carry OUT OF MSB).',
        'Faster adder alternatives (Session 11): Carry Lookahead Adder (CLA) precomputes carries in parallel `O(log n)` using `G = A·B` and `P = A ⊕ B` (more hardware); Carry Save Adder delays carry propagation for 3+ operand sums (multipliers).',
      ],
      formulasOrSnippets: [
        {
          label: 'HalfAdder, FullAdder & Ripple-Carry Delay / Overflow Formulas',
          language: 'hdl',
          content:
`// HalfAdder: sum = a ^ b, carry = a & b
CHIP HalfAdder {
    IN a, b; OUT sum, carry;
    PARTS:
    Xor(a=a, b=b, out=sum);
    And(a=a, b=b, out=carry);
}

// FullAdder: 2 HalfAdders + 1 Or
CHIP FullAdder {
    IN a, b, c; OUT sum, carry;
    PARTS:
    HalfAdder(a=a, b=b, sum=s1, carry=c1);
    HalfAdder(a=s1, b=c, sum=sum, carry=c2);
    Or(a=c1, b=c2, out=carry);
}

// Delay & Overflow Formulas (Session 11):
// T_ripple = n * T_FA          (e.g., 16 * 5 ns = 80 ns)
// Signed Overflow = C_in_MSB XOR C_out_MSB  (C15 XOR C16 in 16-bit)
// Note: (+)+(+) -> (-) OR (-)+(-) -> (+) ALWAYS means signed overflow!`,
        },
      ],
      workedExamples: [
        {
          title: 'Ripple-Carry Delay & Signed Overflow Check',
          problem:
            '1) If one Full Adder takes `T_FA = 5 ns`, what is the worst-case delay of a 16-bit Ripple-Carry Adder? 2) Add `0111 1111 1111 1111` (+32767) and `0000 0000 0000 0001` (+1) and check `C15 XOR C16`.',
          steps: [
            '1) `T_total = n × T_FA = 16 × 5 ns = 80 ns`.',
            '2) Adding +32767 + 1 produces `1000 0000 0000 0000` (-32768).',
            'Trace carries: bits 0..14 all generate carry=1, so carry INTO MSB (`C15`) = `1`. At MSB (bit 15), `0 + 0 + 1 = 1` with carry OUT (`C16`) = `0`.',
            '`Overflow = C15 ⊕ C16 = 1 ⊕ 0 = 1` -> Overflow detected!',
          ],
          finalAnswer: 'Delay = 80 ns; Signed Overflow = 1 (True)',
        },
      ],
      examTips40: [
        'For 2-mark Full Adder truth-table/HDL questions: building FullAdder from `2 HalfAdders + 1 Or` is cleaner, faster to write, and zero-error compared to raw gates.',
        'Note the difference between `Overflow` in UNSIGNED vs SIGNED addition: unsigned overflow is simply `C16 = 1`, whereas signed 2\'s complement overflow is `C15 ⊕ C16 = 1` (two positives giving a negative, or two negatives giving a positive).',
        'Remember Hack `Add16` intentionally discards `C16` (no carry-out pin or hardware overflow flag—why Unit 3 warns about the silent `32767 + 1 = -32768` trap!).',
      ],
      commonTraps: [
        'Checking `C16 == 1` to detect signed overflow! Example: `(-1) + (-1) = 0xFFFF + 0xFFFF = (1) 0xFFFE (-2)` has `C16=1` AND `C15=1`, so `C15 ⊕ C16 = 0` (NO overflow!).',
        'Wiring `sum` instead of `carry` into the next `FullAdder`\'s `c` pin.',
      ],
      selfCheck: [
        {
          id: '1-8-q1',
          prompt: 'If each Full Adder has a propagation delay of 4 ns, what is the worst-case addition time of a 16-bit Ripple-Carry Adder?',
          answer: '64 ns (16 × 4 ns).',
          reasoning: 'T_total = n × T_FA = 16 × 4 = 64 ns.',
          marks: 2,
        },
        {
          id: '1-8-q2',
          prompt: 'When adding two 16-bit 2\'s complement numbers, `C15 = 1` (carry into MSB) and `C16 = 1` (carry out of MSB). Did signed overflow occur?',
          options: ['No (Overflow = C15 XOR C16 = 0)', 'Yes (because C16 = 1)'],
          answer: 'No (Overflow = C15 XOR C16 = 0)',
          reasoning: 'Signed overflow happens only when C15 differs from C16. When both are 1 (like -1 + -1 = -2), the result is valid.',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch1-hack-alu',
      chapterId: 1,
      code: '1.9',
      title: 'The 16-bit Hack ALU: 6 Control Bits, 18 Functions & Flags',
      estimatedMinutes: 22,
      syllabusTags: ['Hack ALU', 'zx/nx/zy/ny/f/no', '18 ALU functions', 'zr and ng flags'],
      sourceRefs: ['Session12.pdf', 'N2T HDL Unit 1 and 2.pdf', 'Question_bank_Unit1.pdf', 'Book Ch. 2'],
      simpleExplanation: {
        hook: 'How can just SIX 1-bit switches (`zx, nx, zy, ny, f, no`) compute `0, 1, -1, x, y, !x, !y, -x, -y, x+1, y+1, x-1, y-1, x+y, x-y, y-x, x&y, x|y` without separate circuits for subtraction or `-1`?',
        paragraphs: [
          'Look at the Hack ALU pipeline—it is pure elegance! Take two 16-bit inputs `x` and `y` and run them through 4 tiny left-to-right stages:',
          '**Stage 1 (Pre-process x):** `zx` zeroes `x` (`Mux16` with `false`); then `nx` bitwise-negates `x1` (`Mux16` between `x1` and `~x1`). Wait: what happens if BOTH `zx=1` and `nx=1`? First `x` becomes `0000...0`, then bitwise NOT turns it into `1111...1 = -1`! Boom—free `-1` constant!',
          '**Stage 2 (Pre-process y):** Identical `zy` then `ny` stages produce `y2`.',
          '**Stage 3 (Core Op `f`):** Compute BOTH `Add16(x2, y2)` and `And16(x2, y2)`, and use `Mux16(sel=f)` to pick `Add` (`f=1`) or `And` (`f=0`).',
          '**Stage 4 (Post-process `no` & Status Flags):** If `no=1`, bitwise-negate the result (`Not16`); otherwise pass through. Simultaneously compute `zr = 1` if `out == 0` (using two `Or8Way` + `Or` + `Not`) and `ng = out[15]` (MSB sign bit!).',
          'Wait—how does `x - y` work with no subtractor? Recall `-y = ~y + 1`! Notice algebraically: `~((~x) + y) = -((~x) + y) - 1 = -((-x - 1) + y) - 1 = x - y`! That\'s why `zx=0, nx=1, zy=0, ny=0, f=1, no=1` gives `x - y`!'
        ],
        analogyTitle: 'Sandwich Assembly Line',
        analogyBody:
          'X goes through two prep stations ("wipe clean?" `zx`, "flip?" `nx`), Y goes through matching stations (`zy, ny`), then the chef either "adds" (`f=1`) or "ANDs" (`f=0`), optionally flips the final dish (`no`), and stamps two quality stickers: `zr` ("is the plate empty?") and `ng` ("is the top bit negative?").',
        stepByStep: [
          'Always apply `zx` BEFORE `nx` (if reversed, zeroing after inverting would erase `-1`!).',
          'Rule of thumb for reading `(zx, nx, zy, ny, f, no)` in exams: trace `x2` (`0` if `zx=1` else `x`, then `~` if `nx=1`), trace `y2` similarly, compute `x2 + y2` (if `f=1`) or `x2 & y2` (if `f=0`), then apply `~` if `no=1` using `~A = -A - 1`!',
          'Algebraic superpower: For 2\'s complement, `~A = -A - 1` and `~(~A + B) = A - B` (so `~` on x + `f=1` + `no=1` = `x - y`!).',
          'By De Morgan, `~((~x) & (~y)) = x | y` -> that is how `x|y` (`010101`) works using only the `And` circuit!',
        ],
      },
      keyTakeaways: [
        '6 ALU inputs (`zx, nx, zy, ny, f, no`) feed 64 mathematically possible settings, of which 18 standard operations are documented.',
        'HIGH-YIELD ALU CODES: `0`=`101010`, `1`=`111111`, `-1`=`111010`, `x`=`001100`, `y`=`110000`, `x+1`=`011111`, `x-1`=`001110`, `x+y`=`000010`, `x-y`=`010011`, `y-x`=`000111`, `x&y`=`000000`, `x|y`=`010101`.',
        'Flag `zr`: `1` iff `out == 0` (built via `Or8Way(low)` OR `Or8Way(high)` -> `Not`).',
        'Flag `ng`: `1` iff `out < 0` (literally just `out[15]`, zero gates needed!).',
        'Notice `ALU` is purely **combinational** (no clock, no internal memory)—it recomputes continuously whenever inputs change.',
      ],
      formulasOrSnippets: [
        {
          label: 'Hack ALU Official HDL & Full 18-Function Truth Table (Session 12 & Book Ch. 2)',
          language: 'hdl',
          content:
`CHIP ALU {
    IN x[16], y[16], zx, nx, zy, ny, f, no;
    OUT out[16], zr, ng;
    PARTS:
    Mux16(a=x, b=false, sel=zx, out=x1);
    Not16(in=x1, out=notx1);
    Mux16(a=x1, b=notx1, sel=nx, out=x2);

    Mux16(a=y, b=false, sel=zy, out=y1);
    Not16(in=y1, out=noty1);
    Mux16(a=y1, b=noty1, sel=ny, out=y2);

    Add16(a=x2, b=y2, out=addxy);
    And16(a=x2, b=y2, out=andxy);
    Mux16(a=andxy, b=addxy, sel=f, out=fout);

    Not16(in=fout, out=nfout);
    Mux16(a=fout, b=nfout, sel=no, out=out, out[0..7]=low, out[8..15]=high, out[15]=ng);

    Or8Way(in=low, out=orlow);
    Or8Way(in=high, out=orhigh);
    Or(a=orlow, b=orhigh, out=nzr);
    Not(in=nzr, out=zr);
}`,
        },
        {
          label: 'All 18 Hack ALU Control Combinations (zx nx zy ny f no)',
          language: 'table',
          content:
`zx nx zy ny  f no | out      || zx nx zy ny  f no | out
------------------+----------++------------------+-----
 1  0  1  0  1  0 |  0       ||  0  0  1  1  1  0 | x - 1
 1  1  1  1  1  1 |  1       ||  1  1  0  0  1  0 | y - 1
 1  1  1  0  1  0 | -1       ||  0  0  0  0  1  0 | x + y
 0  0  1  1  0  0 |  x       ||  0  1  0  0  1  1 | x - y
 1  1  0  0  0  0 |  y       ||  0  0  0  1  1  1 | y - x
 0  0  1  1  0  1 | !x       ||  0  0  0  0  0  0 | x & y
 1  1  0  0  0  1 | !y       ||  0  1  0  1  0  1 | x | y
 0  0  1  1  1  1 | -x       ||------------------+-----
 1  1  0  0  1  1 | -y       ||  Note: D plays 'x',
 0  1  1  1  1  1 | x + 1    ||  A/M plays 'y' in CPU!
 1  1  0  1  1  1 | y + 1    ||`,
        },
      ],
      workedExamples: [
        {
          title: 'Trace ALU for x = 5, y = 3 with Control = 010011 (x - y)',
          problem: 'Trace every stage of the Hack ALU for `x = 5`, `y = 3`, `(zx,nx,zy,ny,f,no) = (0,1,0,0,1,1)`.',
          steps: [
            '`zx=0` -> `x1 = 5`. `nx=1` -> `x2 = ~5 = -6` (in 2\'s comp, `~x = -x - 1`).',
            '`zy=0, ny=0` -> `y2 = 3`.',
            '`f=1` -> `fout = Add16(x2, y2) = -6 + 3 = -3`.',
            '`no=1` -> `out = ~(-3) = -(-3) - 1 = +2` (which equals `5 - 3`!).',
            'Flags: `out != 0` so `zr = 0`; `out > 0` (`out[15] = 0`) so `ng = 0`.',
          ],
          finalAnswer: 'out = 2, zr = 0, ng = 0',
        },
        {
          title: 'Derive `x | y` (010101) Without an OR Circuit Inside Stage 3',
          problem: 'Show why `(0,1,0,1,0,1)` computes `x | y` using only `And16`.',
          steps: [
            '`zx=0, nx=1` -> `x2 = ~x`.',
            '`zy=0, ny=1` -> `y2 = ~y`.',
            '`f=0` -> `fout = (~x) & (~y)`.',
            '`no=1` -> `out = ~((~x) & (~y)) = x | y` by De Morgan\'s Theorem!',
          ],
          finalAnswer: 'out = x | y',
        },
      ],
      examTips40: [
        'Guaranteed 5M/8M question: Write the full `ALU.hdl` OR trace 4–5 control strings `(zx,nx,zy,ny,f,no)` with `zr` and `ng` flags.',
        'Remember how to reconstruct `x + 1` (`011111`): set `x2 = ~x`, `y2 = -1` (`zy=1,ny=1`), add (`~x + (-1)`), then negate `no=1`: `~(~x - 1) = -(-x - 1 - 1) - 1 = x + 1`!',
        'When checking `zr` in HDL, `Not16` then `Or8Way` is NOT needed—just `Or8Way` on `low`, `Or8Way` on `high`, `Or` them, then `Not`!',
      ],
      commonTraps: [
        'Swapping `a` and `b` in `Mux16(a=andxy, b=addxy, sel=f)`: `f=0` MUST select `And`, and `f=1` MUST select `Add`!',
        'Trying to sub-bus `out` inside `ALU` with a separate line `zr = (out == 0)` — HDL has NO `==` operator!',
      ],
      selfCheck: [
        {
          id: '1-9-q1',
          prompt: 'What 6-bit control sequence `(zx, nx, zy, ny, f, no)` computes `1`, `-1`, and `x - y`?',
          answer: '`1` = `111111`, `-1` = `111010`, `x - y` = `010011`.',
          reasoning: '1 = ~((-1)+(-1)) = ~(-2) = +1 -> 111111; -1 = (-1)+0 -> 111010; x-y = ~(~x+y) -> 010011.',
          marks: 2,
        },
        {
          id: '1-9-q2',
          prompt: 'If ALU outputs `-5`, what are `zr` and `ng`?',
          options: ['zr = 0, ng = 1', 'zr = 1, ng = 1', 'zr = 0, ng = 0', 'zr = 1, ng = 0'],
          answer: 'zr = 0, ng = 1',
          reasoning: '-5 is non-zero (zr=0) and negative with MSB out[15]=1 (ng=1).',
          marks: 1,
        },
      ],
    },
    {
      id: 'ch1-logic-families',
      chapterId: 1,
      code: '1.10',
      title: 'Logic Families (TTL vs CMOS), Propagation Delay & Power',
      estimatedMinutes: 15,
      syllabusTags: ['TTL vs CMOS', 'BJT vs MOSFET', 'Propagation delay t_pd', 'Static & dynamic power'],
      sourceRefs: ['Session13.pdf', 'Revision_Unit1.pdf', 'Question_bank_Unit1.pdf'],
      simpleExplanation: {
        hook: 'Logic gates are abstract math on paper—what silicon transistors actually build them, and why does your laptop get hot?',
        paragraphs: [
          'Two classic hardware families turn 0s and 1s into physical voltages: **TTL (Transistor-Transistor Logic)** uses **BJTs** (Bipolar Junction Transistors, current-controlled, 5 V), while modern **CMOS (Complementary Metal-Oxide-Semiconductor)** uses paired **PMOS + NMOS MOSFETs** (voltage-controlled, typically 1.8 V–5 V).',
          'Why did CMOS conquer virtually every modern CPU, phone, and laptop? Static power! In CMOS, at steady 0 or 1, one half of the complementary pair (PMOS or NMOS) is ALWAYS OFF—so almost ZERO current leaks from VDD to Ground when idle (`P_static ≈ 0`)!',
          'Then why does a fast CPU heat up? Dynamic switching power: every time a gate flips 0 <-> 1, it charges/discharges tiny load capacitance `C` at frequency `f` (`P_dynamic = α · C · V² · f`). That `V²` is why lowering core voltage drops heat dramatically!'
        ],
        analogyTitle: 'Bouncer Door vs Airlock Chamber',
        analogyBody:
          'TTL BJT stays warm drawing steady control current like holding a spring door partially open. CMOS is like an airlock with two opposite doors—when the top door (PMOS) is open, the bottom door (NMOS) is sealed shut, so energy is only spent during the brief moment the doors swap!',
        stepByStep: [
          'Propagation delay: `t_pd = t2 - t1` (time from input crossing 50% threshold to output crossing 50% threshold).',
          'Static DC Power (e.g., TTL): `P = V · I`.',
          'CMOS Dynamic Power: `P = α · C · V² · f` (α = activity factor, C = load capacitance, V = supply voltage, f = clock frequency).',
          'Noise Margin: the buffer zone (voltage gap between guaranteed output high/low `V_OH/V_OL` and accepted input `V_IH/V_IL`) protecting signals from electrical interference.',
        ],
      },
      keyTakeaways: [
        'TTL: BJT switches, current-controlled, ~5 V, faster in early 1970s SSI chips, higher static power, moderate noise immunity.',
        'CMOS: PMOS + NMOS MOSFETs, voltage-controlled, near-zero static power, very high transistor density, dominant in modern VLSI/CPUs.',
        'Reducing supply voltage `V` by half cuts CMOS dynamic power to ONE-QUARTER because power scales with `V²`!',
        'Fan-out = max number of standard gate inputs one gate output can reliably drive without losing valid logic voltage.',
      ],
      formulasOrSnippets: [
        {
          label: 'Hardware Timing & Power Equations (Session13 & Revision_Unit1)',
          language: 'formula',
          content:
`Propagation Delay : t_pd = t_output(50%) - t_input(50%) = t2 - t1
Static / DC Power : P = V × I
CMOS Dynamic Power: P_dyn = α · C · V² · f
  where α = switching activity factor (0..1)
        C = load capacitance (Farads)
        V = supply voltage (Volts)
        f = clock frequency (Hz)`,
        },
      ],
      workedExamples: [
        {
          title: 'Compute Static & Dynamic Power + Propagation Delay',
          problem:
            '1) Input switches at `t1 = 2 ns`, output switches at `t2 = 9 ns`. Find `t_pd`. 2) A TTL gate draws `2 mA` at `5 V` -> find `P`. 3) A CMOS gate has `C = 10 pF`, `V = 5 V`, `f = 10 MHz`, `α = 0.5` -> find `P_dyn`.',
          steps: [
            '1) `t_pd = t2 - t1 = 9 - 2 = 7 ns`.',
            '2) `P = V × I = 5 V × 0.002 A = 0.01 W = 10 mW`.',
            '3) Convert units: `C = 10 × 10^-12 F`, `V² = 25`, `f = 10 × 10^6 Hz = 10^7 Hz`.',
            '`P_dyn = 0.5 × (10 × 10^-12) × 25 × 10^7 = 1.25 × 10^-3 W = 1.25 mW`.',
          ],
          finalAnswer: 't_pd = 7 ns; TTL P = 10 mW; CMOS P_dyn = 1.25 mW',
        },
      ],
      examTips40: [
        'For any "Compare TTL vs CMOS" 5-mark question, draw a neat 5-row comparison table: Transistor type, Control mechanism, Static power, Noise margin/Fan-out, Modern use case + write `P = αCV²f`.',
        'Watch unit prefixes in numericals: `pF = 10^-12 F`, `nF = 10^-9 F`, `MHz = 10^6 Hz`, `GHz = 10^9 Hz`, `mA = 10^-3 A`.',
      ],
      commonTraps: [
        'Forgetting to square `V` in `P = αCV²f` or dropping `α` when an activity factor is specified.',
        'Claiming CMOS uses zero total power — static power is ~0, but dynamic switching power rises linearly with frequency `f` and quadratically with `V`.',
      ],
      selfCheck: [
        {
          id: '1-10-q1',
          prompt: 'If CMOS supply voltage V is doubled while C, f, and α stay constant, by what factor does dynamic power increase?',
          options: ['4× (quadruples)', '2× (doubles)', '8×', 'Unchanged'],
          answer: '4× (quadruples)',
          reasoning: 'P_dyn = αCV²f scales with V². Doubling V multiplies V² by 2² = 4.',
          marks: 1,
        },
        {
          id: '1-10-q2',
          prompt: 'Why does a CMOS inverter consume almost zero static power when idle?',
          answer: 'In either steady state (0 or 1), one of the complementary transistors (PMOS or NMOS) is OFF, blocking any direct DC current path from VDD to Ground.',
          reasoning: 'Only tiny leakage current flows except during the brief transition window.',
          marks: 2,
        },
      ],
    },
  ],
};
