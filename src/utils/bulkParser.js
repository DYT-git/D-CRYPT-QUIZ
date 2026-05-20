/**
 * Parses bulk quiz text format into a questions array.
 * 
 * Supported format:
 * Q: Question text
 * A: Option 1
 * B: Option 2
 * C: Option 3
 * D: Option 4
 * ANS: A
 * TIME: 20     (optional, default 20)
 * EXP: Fun fact explanation (optional)
 */
export function parseBulkText(rawText) {
  const errors = [];
  const questions = [];

  // Split into blocks by blank lines
  const blocks = rawText
    .split(/\n\s*\n/)
    .map(b => b.trim())
    .filter(b => b.length > 0);

  if (blocks.length === 0) {
    return { questions: [], errors: ['No questions found. Make sure to separate questions with a blank line.'] };
  }

  blocks.forEach((block, blockIdx) => {
    const lineMap = {};
    const lines = block.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    lines.forEach(line => {
      const match = line.match(/^([A-Za-z]+):\s*(.+)$/);
      if (match) {
        lineMap[match[1].toUpperCase()] = match[2].trim();
      }
    });

    const qNum = blockIdx + 1;

    // Validate required fields
    if (!lineMap['Q']) { errors.push(`Question ${qNum}: Missing Q: field.`); return; }
    if (!lineMap['A']) { errors.push(`Question ${qNum}: Missing A: option.`); return; }
    if (!lineMap['B']) { errors.push(`Question ${qNum}: Missing B: option.`); return; }
    if (!lineMap['C']) { errors.push(`Question ${qNum}: Missing C: option.`); return; }
    if (!lineMap['D']) { errors.push(`Question ${qNum}: Missing D: option.`); return; }
    if (!lineMap['ANS']) { errors.push(`Question ${qNum}: Missing ANS: field.`); return; }

    const ansLetter = lineMap['ANS'].toUpperCase();
    const ansMap = { A: 0, B: 1, C: 2, D: 3 };
    if (!(ansLetter in ansMap)) {
      errors.push(`Question ${qNum}: ANS must be A, B, C, or D. Got "${lineMap['ANS']}".`);
      return;
    }

    const timeLimit = lineMap['TIME'] ? parseInt(lineMap['TIME']) : 20;
    const validTimes = [10, 20, 30, 60];

    questions.push({
      text: lineMap['Q'],
      options: [lineMap['A'], lineMap['B'], lineMap['C'], lineMap['D']],
      correctIndex: ansMap[ansLetter],
      timeLimit: validTimes.includes(timeLimit) ? timeLimit : 20,
      explanation: lineMap['EXP'] || ''
    });
  });

  return { questions, errors };
}

export const BULK_FORMAT_EXAMPLE = `Q: What is the capital of France?
A: London
B: Paris
C: Berlin
D: Madrid
ANS: B
TIME: 20
EXP: Paris has been the capital of France since the 10th century.

Q: Who invented the telephone?
A: Thomas Edison
B: Nikola Tesla
C: Alexander Graham Bell
D: Guglielmo Marconi
ANS: C
TIME: 30

Q: What is the largest planet in our solar system?
A: Saturn
B: Neptune
C: Earth
D: Jupiter
ANS: D
TIME: 20
EXP: Jupiter is so large that all other planets could fit inside it.`;
