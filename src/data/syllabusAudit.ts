import { SyllabusGapItem } from '../types/study';

export const COURSE_METADATA = {
  courseCode: 'ETCCNT301',
  courseName: 'Nand To Tetris-I',
  credits: 4,
  ltp: '3-0-2',
  totalHours: 45,
  evaluation: {
    internal: 40,
    midTerm: 20,
    endTerm: 40,
    total: 100,
  },
  textbook:
    'Noam Nisan & Shimon Schocken, The Elements of Computing Systems (2nd ed. / Nand2Tetris Ch. 1–6)',
};

export const SYLLABUS_AUDIT_ITEMS: SyllabusGapItem[] = [
  {
    id: 'gap-unit2-fsm',
    chapterId: 2,
    syllabusItem: 'Unit 2 · Finite State Machines (Moore vs Mealy) — Session 23',
    status: 'partial-missing-notes',
    details:
      'Unit2_Session22.pdf explicitly states "Next: Session 23 – Finite State Machines", but Session 23 slides are missing from Unit 2.zip. However, QuestionBank_Unit2.pdf contains FSM questions (Q13 Mealy vs Moore, Long Q8 2-state toggle Moore FSM).',
    whatToSupply:
      'Upload Unit2_Session23.pdf (FSM state diagrams/HDL implementation slides) if your instructor shared it separately.',
  },
  {
    id: 'gap-unit2-8k-ram',
    chapterId: 2,
    syllabusItem: 'Unit 2 · "16-bit RAM chips (8K & 16K variants)"',
    status: 'mismatch-noted',
    details:
      'Your syllabus lists "8K & 16K variants", whereas Unit2_Session18.pdf, N2T HDL Unit 1 and 2.pdf, and the Nand2Tetris book cover RAM8 → RAM64 → RAM512 → RAM4K → RAM16K (and Screen is the 8K 16-bit memory-mapped RAM chip with a 13-bit address).',
    whatToSupply:
      'Confirm whether your class covered a custom RAM8K chip (2 × RAM4K + DMux/Mux16) or meant Screen (8K words). Both are explained carefully in Topic 2.5.',
  },
  {
    id: 'gap-unit1-mux4way-naming',
    chapterId: 1,
    syllabusItem: 'Unit 1 · Mux4Way vs Mux4Way16 naming & Bitwise Shifter (Lab 1–2)',
    status: 'mismatch-noted',
    details:
      'Session9.pdf introduces 1-bit Mux4Way, while N2T HDL Unit 1 and 2.pdf and Book Ch. 1 use 16-bit Mux4Way16 / Mux8Way16. Also Lab 2 ("Design 2-bit barrel/logical shifter") is listed in Session 0 PPTX without separate shifter HDL slides.',
    whatToSupply:
      'If your faculty gave a custom Mux4Way.hdl or Shifter.hdl lab sheet, you can share it to add exact pin names.',
  },
  {
    id: 'gap-unit3-waveform',
    chapterId: 3,
    syllabusItem: 'Unit 3 · Waveform inspection (GTKWave/ModelSim) & Pipelining depth',
    status: 'partial-missing-notes',
    details:
      'Syllabus mentions "Waveform inspection via open-source tools (GTKWave/ModelSim)" and "Pipelining preview". N2T_Unit3_CPU_Architecture_Notes.pdf covers 5-stage pipeline concepts, 3 hazards, and regression testing nicely, but does not include GTKWave/ModelSim VCD commands or Verilog testbenches.',
    whatToSupply:
      'Share any Experiment 4 / GTKWave / ModelSim lab handout if tested in viva or end-term.',
  },
  {
    id: 'gap-unit4-sourcemap-capstone',
    chapterId: 4,
    syllabusItem: 'Unit 4 · Source-map file generation & Capstone OS monitor/interrupts',
    status: 'partial-missing-notes',
    details:
      'Unit4 Notes mention "source map" as a good assembler habit and Syllabus lists "basic interrupt/exception handling" in Capstone Lab, without specifying an exact file schema (e.g., JSON/CSV) or interrupt vector address (Hack hardware has no built-in interrupt vector in Book Ch. 4–5).',
    whatToSupply:
      'Share your Capstone rubric or assembler source-map specification if one was distributed.',
  },
  {
    id: 'gap-exam-pattern',
    chapterId: 'exam',
    syllabusItem: 'End-Term 40-Mark Question Paper Section Split',
    status: 'partial-missing-notes',
    details:
      'Session 0 PPTX confirms Evaluation = 40 Internal + 20 Mid-Term + 40 End-Term, and Unit 1/2 Question Banks use 2-mark Short Answer + 5M/8M Long Answer (plus class MCQs). The exact End-Term section template (e.g., Q1 compulsory 2M vs choice structure) is not stated in the PDFs.',
    whatToSupply:
      'Paste a past 40-mark End-Term paper blueprint if your university gave one; meanwhile our Mock 40/40 Exam lets you practice both 1M/2M/5M/8M formats.',
  },
];
