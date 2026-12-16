"use strict";

const steps = [
  {
    label: "Practice",
    question: "What will students practice?",
    original: "Watch a short video that defines credibility criteria.",
    choices: [
      {
        title: "Compare two sources",
        description: "Use two fictional articles about a campus bike-share proposal.",
        preview: "Compare a student newspaper report with an unsigned promotional post about the same proposal.",
        feedback: "A shared question makes it easier to see how authorship, evidence, and purpose affect credibility.",
        aligned: true
      },
      {
        title: "Annotate one source",
        description: "Mark the author, evidence, and purpose in one campus news story.",
        preview: "Highlight clues about credibility in a student newspaper report.",
        feedback: "Annotation builds a useful skill. Students still need a second source to practice making a comparative judgment.",
        aligned: false
      },
      {
        title: "Review credibility terms",
        description: "Match credibility terms to definitions before evaluating a source.",
        preview: "Match authorship, evidence, and purpose to their definitions.",
        feedback: "Vocabulary practice helps students recall the criteria. It does not show whether they can apply those criteria to two sources.",
        aligned: false
      }
    ]
  },
  {
    label: "Evidence",
    question: "What will students submit?",
    original: "Submit a quiz that checks recall of the video.",
    choices: [
      {
        title: "A claim with evidence",
        description: "Choose the stronger source and justify the choice with details.",
        preview: "Name the more credible source and cite one relevant detail from each source to explain why.",
        feedback: "The two details make students’ reasoning visible and give you evidence of both comparison and judgment.",
        aligned: true
      },
      {
        title: "A completed checklist",
        description: "Mark whether each source meets a set of credibility criteria.",
        preview: "Submit a checklist on authorship, corroboration, and purpose for both sources.",
        feedback: "The checklist shows which clues students notice. Add an explanation prompt to see how they weigh conflicting clues.",
        aligned: false
      },
      {
        title: "A multiple-choice answer",
        description: "Select the more credible source from two options.",
        preview: "Select the stronger source in a one-question quiz.",
        feedback: "The response shows which source students chose. It gives you little evidence about how they reached that judgment.",
        aligned: false
      }
    ]
  },
  {
    label: "Feedback",
    question: "When will students get feedback?",
    original: "See a quiz score after submitting.",
    choices: [
      {
        title: "After a draft, before revision",
        description: "Reveal an annotated example and let students revise their reasoning.",
        preview: "After the first attempt, show an annotated model and ask students to revise one part of their answer.",
        feedback: "Feedback comes while students can still use it. The revision shows how their reasoning changed.",
        aligned: true
      },
      {
        title: "After final submission",
        description: "Return a short comment on how the student used the criteria.",
        preview: "Return a brief instructor comment about the student’s use of credibility criteria after grading.",
        feedback: "A targeted comment can guide future work. A revision opportunity would help students apply it to this task.",
        aligned: false
      },
      {
        title: "Before the activity",
        description: "Walk through a worked example with a different pair of sources.",
        preview: "Model how to weigh evidence from a separate pair of sources before students begin.",
        feedback: "A model lowers the barrier to getting started. Follow it with feedback on students’ own choices to help them correct misunderstandings.",
        aligned: false
      }
    ]
  }
];

const buttons = [...document.querySelectorAll("[data-step]")];
const lab = document.querySelector("#lab");
const workspace = document.querySelector("#workspace");
const comparison = document.querySelector("#comparison");
const title = document.querySelector("#step-title");
const comparisonTitle = document.querySelector("#comparison-title");
const options = document.querySelector("#options");
const tradeoff = document.querySelector("#tradeoff");
const next = document.querySelector("#next");
const back = document.querySelector("#back");
const reset = document.querySelector("#reset");
const compareStep = steps.length;

let selections = steps.map(() => -1);
let current = 0;
let editing = false;

function isComplete() {
  return selections.every((choice) => choice >= 0);
}

function previewItem(step, index, original, withEdit) {
  const row = document.createElement("div");
  row.className = "preview-item";

  const label = document.createElement("dt");
  label.textContent = step.label;

  const value = document.createElement("dd");
  const choice = step.choices[selections[index]];
  value.textContent = !original && choice ? choice.preview : step.original;
  row.append(label, value);

  if (!original && (withEdit || !choice)) {
    const note = document.createElement("dd");
    note.className = "note";
    note.textContent = choice ? choice.feedback : "Original lesson";
    row.append(note);
  }

  if (withEdit) {
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "edit";
    edit.textContent = `Edit ${step.label.toLowerCase()}`;
    edit.addEventListener("click", () => goTo(index, true));
    value.append(document.createElement("br"), edit);
  }

  return row;
}

function renderPreview(selector, original = false, withEdit = false) {
  document.querySelector(selector).replaceChildren(
    ...steps.map((step, index) => previewItem(step, index, original, withEdit))
  );
}

function updateControls() {
  for (const [index, button] of buttons.entries()) {
    if (index === current) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  }

  buttons[compareStep].disabled = !isComplete();
  reset.disabled = selections.every((choice) => choice < 0);
  next.disabled = selections[current] === -1;
  const canCompare = isComplete() && (editing || current === compareStep - 1);
  next.textContent = canCompare ? "Compare lessons" : "Continue";
  back.hidden = current === 0 || editing;
}

function selectChoice(index) {
  selections[current] = index;
  tradeoff.textContent = steps[current].choices[index].feedback;
  renderPreview("#preview");
  updateControls();
}

function renderDecision() {
  const step = steps[current];
  title.textContent = step.question;
  document.querySelector("#step-count").textContent = `Decision ${current + 1} of ${steps.length}`;
  document.querySelector("#choice-legend").textContent = step.question;
  tradeoff.textContent = step.choices[selections[current]]?.feedback ?? "";

  options.replaceChildren(...step.choices.map((choice, index) => {
    const option = document.createElement("label");
    option.className = "option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "decision";
    radio.checked = selections[current] === index;
    radio.addEventListener("change", () => selectChoice(index));

    const copy = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = choice.title;
    const description = document.createElement("small");
    description.textContent = choice.description;
    copy.append(name, description);
    option.append(radio, copy);
    return option;
  }));

  renderPreview("#preview");
}

function renderComparison() {
  const needsReview = steps.filter((step, index) => !step.choices[selections[index]].aligned);
  const names = needsReview.map((step) => step.label.toLowerCase());
  const label = new Intl.ListFormat("en", { type: "conjunction" }).format(names);
  document.querySelector("#summary").textContent = needsReview.length
    ? `Revisit ${label} to see how those choices could give students more opportunity to compare sources, explain evidence, or revise their thinking.`
    : "Your redesign gives students a chance to compare two sources, explain their judgment with evidence, and revise after feedback.";
  renderPreview("#original", true);
  renderPreview("#redesign", false, true);
}

function goTo(index, fromComparison = false, moveFocus = true) {
  if (index === compareStep && !isComplete()) {
    index = selections.indexOf(-1);
  }

  current = index;
  editing = fromComparison;
  const comparing = current === compareStep;
  workspace.hidden = comparing;
  comparison.hidden = !comparing;

  if (comparing) {
    renderComparison();
  } else {
    renderDecision();
  }

  updateControls();
  if (moveFocus) {
    (comparing ? comparisonTitle : title).focus();
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => goTo(Number(button.dataset.step)));
}
back.addEventListener("click", () => goTo(current - 1));
next.addEventListener("click", () => goTo(editing ? compareStep : current + 1));
reset.addEventListener("click", () => {
  selections = steps.map(() => -1);
  goTo(0);
});

lab.hidden = false;
goTo(0, false, false);
