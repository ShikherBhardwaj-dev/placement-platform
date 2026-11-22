exports.evaluate = (questions, answers) => {
  const given = new Map();
  for (const a of answers) {
    if (a && a.questionId != null) given.set(String(a.questionId), a.selected);
  }

  let score = 0;
  // Loop over the TEST's questions, not the submitted answers, so extra or
  // duplicate answers can't inflate the score
  const review = questions.map((q) => {
    const selected = given.has(String(q._id)) ? given.get(String(q._id)) : null;
    const correct = selected !== null && selected === q.correctAnswer;
    if (correct) score++;
    return {
      questionId: q._id,
      title: q.title,
      topic: q.topic,
      selected,
      correctAnswer: q.correctAnswer,
      correct,
      explanation: q.explanation,
    };
  });

  return { score, total: questions.length, review };
};