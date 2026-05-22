import { IAssignment } from '../types';

export function buildPrompt(assignment: IAssignment, sourceMaterial = ''): string {
  const sectionDetails = assignment.questionTypes
    .map((qt, index) => {
      const sectionLabel = String.fromCharCode(65 + index); // A, B, C...
      return `- Section ${sectionLabel}: "${qt.type}" — ${qt.count} questions, ${qt.marks} marks each`;
    })
    .join('\n');

  const materialBlock = sourceMaterial
    ? `\n**Source Material (uploaded by teacher — base questions on this content where possible):**\n"""\n${sourceMaterial}\n"""\n`
    : '';

  const prompt = `You are an expert exam paper creator for schools. Generate a structured question paper based on the following specifications.

**School:** ${assignment.schoolName}
**Subject:** ${assignment.subject}
**Grade/Class:** ${assignment.grade}
**Duration:** ${assignment.duration}
**Total Marks:** ${assignment.totalMarks}
**Total Questions:** ${assignment.totalQuestions}

**Sections:**
${sectionDetails}

**Additional Instructions from Teacher:** ${assignment.additionalInstructions || 'None'}
${materialBlock}

**RULES:**
1. Generate questions appropriate for the grade level and subject.
2. Each section must have the EXACT number of questions specified.
3. Distribute difficulty levels across questions: roughly 40% Easy, 40% Moderate, 20% Challenging.
4. For Multiple Choice Questions, provide exactly 4 options labeled (a), (b), (c), (d).
5. Ensure questions are diverse and cover different topics within the subject.
6. Also generate an answer key with brief answers for each question.

**RESPONSE FORMAT — Return ONLY valid JSON matching this exact structure:**
{
  "sections": [
    {
      "title": "Short Answer Questions",
      "sectionLabel": "Section A",
      "instruction": "Attempt all questions. Each question carries 2 marks",
      "questionType": "Short Questions",
      "marksPerQuestion": 2,
      "questions": [
        {
          "questionNumber": 1,
          "text": "Question text here",
          "type": "Short Questions",
          "difficulty": "easy",
          "marks": 2,
          "options": []
        }
      ]
    }
  ],
  "answerKey": [
    {
      "questionNumber": 1,
      "answer": "Brief answer here"
    }
  ],
  "generalInstructions": "All questions are compulsory unless stated otherwise."
}

**IMPORTANT:**
- questionNumber must be globally sequential across all sections (1, 2, 3... not resetting per section).
- difficulty must be exactly one of: "easy", "medium", "hard"
- For MCQs, options must be an array of 4 strings.
- Return ONLY the JSON, no markdown fences, no explanations.`;

  return prompt;
}
