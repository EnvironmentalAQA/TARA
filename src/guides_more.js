/* Deeper guide material: a fuller explanation of each question type and two more original practice examples.
   Merged into window.GUIDES by id. */
(function () {
  const MORE = {
    'main-conclusion': {
      deep: ['Map the argument before reading the options: label each sentence R (reason), IC (intermediate conclusion), C (main conclusion), CA (counter-argument) or X (context).',
        'A recommendation ("should", "ought", "needs to") is very often the main conclusion, because facts in the passage are usually there to support it.',
        'If two options both look right, ask which one the other supports. The one being supported is higher up the argument.',
        'Paraphrase test: the correct option says the same thing as the author\'s conclusion, in different words, with the same scope and strength.'],
      practice: [
        { q: 'Some people say homework improves results, but studies of primary-age pupils find no such effect. Younger children also lose time for play, which matters for their development. Primary schools should therefore stop setting homework.', a: 'Main conclusion: primary schools should stop setting homework. "Studies find no effect" is a reason; "homework improves results" is a counter-argument the author rejects.' },
        { q: 'Electric scooters cut short car journeys. Fewer short car journeys reduce urban air pollution. So electric scooters can help cities meet their air-quality targets, and councils should allow scooter-hire schemes.', a: 'The intermediate conclusion is that scooters can help meet air-quality targets; the main conclusion is that councils should allow scooter-hire schemes.' }] },
    'drawing-conclusion': {
      deep: ['The correct answer must be true if the passage is true: treat the passage as fact and ask "must this follow?"',
        'Watch quantifiers: "some", "most", "all", "only". A passage about "most" never lets you conclude "all".',
        'Correct answers are often cautious and combine two pieces of information from the passage.',
        'Eliminate options that introduce new information, even if plausible in real life.'],
      practice: [
        { q: 'All the members of the chess club are also in the maths club. Some members of the maths club play the piano.', a: 'Nothing follows about chess players and the piano: the piano players in the maths club may or may not include chess club members.' },
        { q: 'The museum is free on Mondays. Tom visited the museum and paid for entry.', a: 'Tom did not visit on a Monday (assuming the stated policy was in force).' }] },
    'assumption': {
      deep: ['An assumption is an unstated step the argument needs. Negation test: if the negation of the option destroys the argument, it is a necessary assumption.',
        'Look for the gap between the reasons and the conclusion – especially a change of terms (e.g. from "popular" to "good").',
        'Don\'t pick statements already given in the passage; they are reasons, not assumptions.'],
      practice: [
        { q: 'Sales of e-books have risen, so people are reading more.', a: 'Assumes that the rise in e-book sales is not simply replacing print book sales (overall reading has increased).' },
        { q: 'The new drug lowered blood pressure in trials, so it will reduce heart attacks.', a: 'Assumes that lowering blood pressure by this drug reduces heart attacks (no other harmful side effects outweigh the benefit).' }] },
    'evidence': {
      deep: ['Identify the conclusion first, then ask whether the new evidence makes it more or less likely.',
        'Weakeners often provide an alternative explanation or show a correlation is not causation.',
        'Strengtheners often rule out an alternative explanation or show the reasoning applies more widely.'],
      practice: [
        { q: 'A town with more cycle lanes has fewer car accidents, so cycle lanes reduce accidents. Which weakens this? "The town also lowered its speed limit at the same time."', a: 'Weakens: an alternative explanation for fewer accidents.' },
        { q: 'Same argument. Which strengthens? "Accident rates fell only on roads where cycle lanes were added."', a: 'Strengthens: rules out a town-wide cause.' }] },
    'reasoning-errors': {
      deep: ['Common flaws: confusing correlation with causation, generalising from a small sample, confusing necessary and sufficient conditions, circular reasoning, ad hominem, straw man, false dilemma, slippery slope, post hoc.',
        'Describe the flaw abstractly, then match the option that names it.'],
      practice: [
        { q: 'If it rains, the match is cancelled. The match was cancelled, so it must have rained.', a: 'Affirming the consequent: the match could have been cancelled for another reason.' },
        { q: 'Either we ban all cars from the city or pollution will never fall.', a: 'False dilemma: other options exist.' }] },
    'matching': {
      deep: ['Reduce the passage to its logical structure using letters (A, B) and compare the options\' structures, not their topics.',
        'Check the strength of the conclusion and any conditionals match exactly.'],
      practice: [
        { q: 'Structure: All A are B; C is A; so C is B.', a: 'Match: "All dogs are mammals; Rex is a dog; so Rex is a mammal."' },
        { q: 'Structure: If A then B; not B; so not A.', a: 'Match: "If the shop is open, the lights are on; the lights are off; so the shop is closed."' }] },
    'principles': {
      deep: ['A principle is a general rule that supports the argument\'s reasoning beyond the particular case.',
        'The correct principle covers the case in the passage and links the reasons to the conclusion.',
        'Wrong options are often too narrow (just restate the case) or go beyond the argument.'],
      practice: [
        { q: 'Supermarkets should not sell energy drinks to under-16s, because the drinks harm children\'s health.', a: 'Principle: businesses should not sell products to children that are likely to harm them.' },
        { q: 'We should restore the old bridge because it is part of the town\'s heritage.', a: 'Principle: features of historic value should be preserved.' }] },
    'relevant-selection': {
      deep: ['Start from the question and find only the information needed; most of the data is a distractor.',
        'Underline units and conditions; check whether the question asks for "at least", "at most" or "exactly".'],
      practice: [
        { q: 'A train leaves at 09:40 and takes 2 h 35 min. A connecting bus leaves every 20 minutes from 12:00. What is the earliest bus?', a: 'Train arrives 12:15, so the 12:20 bus.' },
        { q: 'Tickets cost £8 for adults and £5 for children; a family ticket (2 adults and 2 children) costs £22. What does a family of 2 adults and 3 children pay at least?', a: 'Family ticket + 1 child = £27 (cheaper than £31 separately).' }] },
    'finding-procedures': {
      deep: ['Find the method or formula; set up the calculation in words first, then numbers.',
        'Try small cases or trial and improvement when algebra is slow; check the answer against the options.'],
      practice: [
        { q: 'A price is increased by 25% and then reduced by 20%. What is the overall change?', a: '1.25 × 0.8 = 1, so no change.' },
        { q: 'Three friends share a bill in the ratio 2:3:5. The largest share is £40. What is the total bill?', a: '5 parts = £40, so 10 parts = £80.' }] },
    'similarity': {
      deep: ['Identify the structure of the given situation and find the option with the same underlying structure, not the same surface details.'],
      practice: [
        { q: 'Which situation is like "buying 3 for the price of 2"? ', a: 'A one-third discount on each item (each item effectively costs two-thirds).' },
        { q: 'Which is similar to "a ratio that stays constant as numbers scale up"?', a: 'Direct proportion, e.g. cost per kilogram of apples.' }] },
    'writing': {
      deep: ['Plan for about 5 minutes: decide your position, two or three main arguments, and a counter-argument with a response.',
        'Structure: introduction defining terms and stating your position; body paragraphs with reasons and examples; a counter-argument; conclusion.',
        'Use precise examples and avoid vague generalisations.'],
      practice: [
        { q: '"Social media does more harm than good." Discuss.', a: 'Plan: define harm and good; argue harm to mental health and spread of misinformation; counter: connectivity, activism; conclude with a qualified judgement.' },
        { q: '"Universities should prioritise teaching over research." Discuss.', a: 'Plan: teaching as main purpose for students; research drives knowledge and attracts funding; conclude both are interdependent.' }] },
  };
  (window.GUIDES || []).forEach(g => { const m = MORE[g.id]; if (m) Object.assign(g, m); });
})();
