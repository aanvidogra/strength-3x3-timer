import React, { useEffect, useMemo, useRef, useState } from "react";

const defaultMovements = {
  upper: [
    "Wide Shoulder Press",
    "Lying Narrow Chest Press",
    "Plank Renegade Row",
  ],

  lower: [
    "Elevated Squat",
    "R Reverse Lunge",
    "L Reverse Lunge",
    "Glute Bridge",
  ],

  core: [
    "Hollow Hold",
    "Russian Twist",
    "Single Leg Lifts",
  ],
};

const defaultCardioMovements = {
  cardio1: [
    "Squat w/ Alternating Reach to Middle",
    "Side Skaters",
    "Fast Feet",
  ],

  cardio2: [
    "High Knees",
    "Mountain Climbers",
    "Plank Jumps",
  ],

  finalCardio: [
    "Jumping Jacks",
    "Squat Jumps",
    "Cardio Movement 3",
    "Freestyle Finish",
  ],
};

const defaultSettings = {
  warmupDuration: 300,
  cooldownDuration: 300,
};

const roundDurations = [40, 30, 20];
const transitionDuration = 15;
const roundResetDuration = 30;

function addTransition(steps, nextTitle) {
  steps.push({
    type: "transition",
    block: "Transition",
    title: "15 Second Transition",
    duration: transitionDuration,
    note: nextTitle
      ? `Reset, breathe, and prepare for: ${nextTitle}`
      : "Reset, breathe, and prepare for the next movement",
  });
}

function addRoundReset(steps, nextRoundDuration) {
  steps.push({
    type: "reset",
    block: "Round Reset",
    title: "30 Second Reset",
    duration: roundResetDuration,
    note: `Reset weights, breathe, and prepare for the ${nextRoundDuration}-second round`,
  });
}

function addDemo(steps, title) {
  steps.push({
    type: "demo",
    block: "Demo",
    title,
    duration: 90,
    note: "Coach demonstration and setup",
  });
}

function addCardioTransition(steps) {
  steps.push({
    type: "transition",
    block: "Cardio Demo / Reset",
    title: "Cardio Demo / Transition / Reset",
    duration: 30,
    note: "Demo cardio movements and reset station",
  });
}

function buildStrengthBlock(
  steps,
  blockKey,
  blockName,
  focus,
  movements
) {
  roundDurations.forEach((duration, roundIndex) => {
    movements[blockKey].forEach((movement, moveIndex) => {
      const movementTitle =
        movement || `${blockName} Movement ${moveIndex + 1}`;

      const isLastMoveInRound =
        moveIndex === movements[blockKey].length - 1;

      steps.push({
        type: "strength",
        block: blockName,
        title: movementTitle,
        duration,
        round: roundIndex + 1,
        movementNumber: moveIndex + 1,
        note: `Round ${roundIndex + 1}: ${duration}s • ${focus}`,
      });

      if (!isLastMoveInRound) {
        const nextMovement =
          movements[blockKey][moveIndex + 1] || "next movement";

        addTransition(steps, nextMovement);
      }
    });
