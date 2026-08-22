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

    if (roundIndex < roundDurations.length - 1) {
      addRoundReset(
        steps,
        roundDurations[roundIndex + 1]
      );
    }
  });
}

function buildCardioBlock(
  steps,
  cardioMoves,
  blockLabel
) {
  cardioMoves.forEach((movement, index) => {
    steps.push({
      type: "cardio",
      block: blockLabel,
      title:
        movement || `Cardio Movement ${index + 1}`,
      duration: 20,
      movementNumber: index + 1,
      note: `Cardio ${index + 1} of 3 • 20 seconds`,
    });
  });
}

function buildWorkout(
  movements,
  cardioMovements,
  settings
) {
  const steps = [];

  steps.push({
    type: "warmup",
    block: "Warm-Up",
    title: "Coach's Choice Warm-Up",
    duration: settings.warmupDuration,
    note: "5 minutes • Coach's choice",
  });

  addDemo(steps, "Upper Body Demo");

  buildStrengthBlock(
    steps,
    "upper",
    "Upper Body Block",
    "3 moves • Control • Stability • Full range",
    movements
  );

  addCardioTransition(steps);

  buildCardioBlock(
    steps,
    cardioMovements.cardio1,
    "Cardio Block 1"
  );

  addDemo(steps, "Lower Body Demo");

  buildStrengthBlock(
    steps,
    "lower",
    "Lower Body Block",
    "4 moves • Bigger muscle group • Right/left movement pairing",
    movements
  );

  addCardioTransition(steps);

  buildCardioBlock(
    steps,
    cardioMovements.cardio2,
    "Cardio Block 2"
  );

  addDemo(steps, "Core Demo");

  buildStrengthBlock(
    steps,
    "core",
    "Core Block",
    "3 moves • Stability • Control • Intentional engagement",
    movements
  );

  steps.push({
    type: "transition",
    block: "Cardio Demo",
    title: "Final Cardio Demo",
    duration: 30,
    note: "Explain final cardio and freestyle",
  });

  steps.push({
    type: "cardio",
    block: "Final Cardio",
    title:
      cardioMovements.finalCardio[0] ||
      "Final Cardio Move 1",
    duration: 45,
    movementNumber: 1,
    note: "Final Cardio • Move 1 of 3 • 45 seconds",
  });

  steps.push({
    type: "cardio",
    block: "Final Cardio",
    title:
      cardioMovements.finalCardio[1] ||
      "Final Cardio Move 2",
    duration: 45,
    movementNumber: 2,
    note: "Final Cardio • Move 2 of 3 • 45 seconds",
  });

  steps.push({
    type: "freestyle",
    block: "Final Cardio",
    title:
      cardioMovements.finalCardio[2] ||
      "Freestyle Finish",
    duration: 30,
    movementNumber: 3,
    note: "Final Cardio • Freestyle • 30 seconds",
  });

  steps.push({
    type: "cooldown",
    block: "Cooldown",
    title: "Coach's Choice Cool Down",
    duration: settings.cooldownDuration,
    note: "5 minutes • Coach's choice",
  });

  return steps;
}

function formatTime(totalSeconds) {
  const safeSeconds = Math.max(
    0,
    Number(totalSeconds) || 0
  );

  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${minutes}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

function getStoredMovements() {
  try {
    const saved = window.localStorage.getItem(
      "strength3x3Movements"
    );

    if (!saved) return defaultMovements;

    const parsed = JSON.parse(saved);

    const upper = Array.isArray(parsed.upper)
      ? parsed.upper.slice(0, 3)
      : [...defaultMovements.upper];

    const lower = Array.isArray(parsed.lower)
      ? parsed.lower.slice(0, 4)
      : [...defaultMovements.lower];

    const core = Array.isArray(parsed.core)
      ? parsed.core.slice(0, 3)
      : [...defaultMovements.core];

    while (upper.length < 3) {
      upper.push(
        `Upper Movement ${upper.length + 1}`
      );
    }

    while (lower.length < 4) {
      lower.push(
        `Lower Movement ${lower.length + 1}`
      );
    }

    while (core.length < 3) {
      core.push(
        `Core Movement ${core.length + 1}`
      );
    }

    return {
      upper,
      lower,
      core,
    };
  } catch {
    return defaultMovements;
  }
}

function getStoredCardioMovements() {
  try {
    const saved = window.localStorage.getItem(
      "strength3x3CardioMovements"
    );

    if (!saved) {
      return defaultCardioMovements;
    }

    const parsed = JSON.parse(saved);

    const cardio1 = Array.isArray(parsed.cardio1)
      ? parsed.cardio1.slice(0, 3)
      : [...defaultCardioMovements.cardio1];

    const cardio2 = Array.isArray(parsed.cardio2)
      ? parsed.cardio2.slice(0, 3)
      : [...defaultCardioMovements.cardio2];

    const finalCardio = Array.isArray(
      parsed.finalCardio
    )
      ? parsed.finalCardio.slice(0, 3)
      : [...defaultCardioMovements.finalCardio];

    while (cardio1.length < 3) {
      cardio1.push(
        `Cardio Movement ${cardio1.length + 1}`
      );
    }

    while (cardio2.length < 3) {
      cardio2.push(
        `Cardio Movement ${cardio2.length + 1}`
      );
    }

    while (finalCardio.length < 3) {
      finalCardio.push(
        `Final Cardio Movement ${
          finalCardio.length + 1
        }`
      );
    }

    return {
      cardio1,
      cardio2,
      finalCardio,
    };
  } catch {
    return defaultCardioMovements;
  }
}

function getStoredSettings() {
  try {
    const saved = window.localStorage.getItem(
      "strength3x3Settings"
    );

    if (!saved) {
      return defaultSettings;
    }

    const parsed = JSON.parse(saved);

    return {
      warmupDuration:
        parsed.warmupDuration ||
        defaultSettings.warmupDuration,

      cooldownDuration:
        parsed.cooldownDuration ||
        defaultSettings.cooldownDuration,
    };
  } catch {
    return defaultSettings;
  }
}

function AppButton({
  children,
  onClick,
  variant = "primary",
  wide = false,
}) {
  const base =
    "rounded-2xl px-4 py-4 text-base font-bold transition active:scale-[0.98]";

  const styles =
    variant === "primary"
      ? "bg-white text-neutral-950 hover:bg-neutral-200"
      : variant === "outline"
      ? "border border-neutral-700 bg-transparent text-white hover:bg-neutral-800"
      : "bg-neutral-800 text-white hover:bg-neutral-700";

  return (
    <button
      onClick={onClick}
      className={`${base} ${styles} ${
        wide ? "w-full" : ""
      }`}
      type="button"
    >
      {children}
    </button>
  );
}

function AppCard({
  children,
  className = "",
}) {
  return (
    <div
      className={`rounded-3xl border border-neutral-800 bg-neutral-900 shadow-2xl ${className}`}
    >
      {children}
    </div>
  );
}

export default function Strength3x3TimerApp() {
  const [movements, setMovements] =
    useState(getStoredMovements);

  const [
    cardioMovements,
    setCardioMovements,
  ] = useState(getStoredCardioMovements);

  const [settings, setSettings] =
    useState(getStoredSettings);

  const [stepIndex, setStepIndex] =
    useState(0);

  const [timeLeft, setTimeLeft] =
    useState(settings.warmupDuration);

  const [isRunning, setIsRunning] =
    useState(false);

  const [soundOn, setSoundOn] =
    useState(true);

  const [showSettings, setShowSettings] =
    useState(false);

  const audioContextRef = useRef(null);
  const advancingRef = useRef(false);

  const steps = useMemo(
    () =>
      buildWorkout(
        movements,
        cardioMovements,
        settings
      ),
    [
      movements,
      cardioMovements,
      settings,
    ]
  );

  const current =
    steps[stepIndex] || steps[0];

  const next =
    steps[stepIndex + 1];

  const totalWorkoutSeconds =
    steps.reduce(
      (sum, step) =>
        sum + step.duration,
      0
    );

  const elapsedBeforeCurrent =
    steps
      .slice(0, stepIndex)
      .reduce(
        (sum, step) =>
          sum + step.duration,
        0
      );

  const elapsed =
    elapsedBeforeCurrent +
    (current.duration - timeLeft);

  const progress = Math.min(
    100,
    Math.max(
      0,
      (elapsed / totalWorkoutSeconds) *
        100
    )
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "strength3x3Movements",
        JSON.stringify(movements)
      );
    } catch {
      //
    }
  }, [movements]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "strength3x3CardioMovements",
        JSON.stringify(cardioMovements)
      );
    } catch {
      //
    }
  }, [cardioMovements]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "strength3x3Settings",
        JSON.stringify(settings)
      );
    } catch {
      //
    }
  }, [settings]);

  function beep(
    frequency = 880,
    duration = 0.12,
    type = "normal"
  ) {
    if (!soundOn) return;

    try {
      const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

      if (!AudioContextClass) return;

      if (!audioContextRef.current) {
        audioContextRef.current =
          new AudioContextClass();
      }

      const ctx =
        audioContextRef.current;

      if (type === "bell") {
        const oscillator1 =
          ctx.createOscillator();

        const oscillator2 =
          ctx.createOscillator();

        const gain =
          ctx.createGain();

        oscillator1.type = "sine";
        oscillator2.type = "triangle";

        oscillator1.frequency.setValueAtTime(
          880,
          ctx.currentTime
        );

        oscillator2.frequency.setValueAtTime(
          1320,
          ctx.currentTime
        );

        gain.gain.setValueAtTime(
          1.5,
          ctx.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + 1.2
        );

        oscillator1.connect(gain);
        oscillator2.connect(gain);
        gain.connect(ctx.destination);

        oscillator1.start();
        oscillator2.start();

        oscillator1.stop(
          ctx.currentTime + 1.2
        );

        oscillator2.stop(
          ctx.currentTime + 1.2
        );

        return;
      }

      const oscillator =
        ctx.createOscillator();

      const gain =
        ctx.createGain();

      oscillator.frequency.value =
        frequency;

      oscillator.type = "sine";

      gain.gain.setValueAtTime(
        0.8,
        ctx.currentTime
      );

      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + duration
      );

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start();

      oscillator.stop(
        ctx.currentTime + duration
      );
    } catch {
      //
    }
  }

  useEffect(() => {
    advancingRef.current = false;

    setTimeLeft(
      steps[stepIndex]?.duration || 0
    );
  }, [stepIndex, steps]);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const timer =
      window.setInterval(() => {
        setTimeLeft((prev) => {
          if (
            prev === 4 ||
            prev === 3 ||
            prev === 2
          ) {
            beep(700, 0.08);
          }

          if (prev <= 1) {
            if (
              !advancingRef.current
            ) {
              advancingRef.current =
                true;

              beep(
                0,
                0,
                "bell"
              );

              window.setTimeout(
                () => {
                  setStepIndex(
                    (index) => {
                      if (
                        index <
                        steps.length - 1
                      ) {
                        return index + 1;
                      }

                      setIsRunning(false);

                      return index;
                    }
                  );
                },
                150
              );
            }

            return 0;
          }

          return prev - 1;
        });
      }, 1000);

    return () =>
      window.clearInterval(timer);
  }, [
    isRunning,
    steps.length,
    soundOn,
  ]);

  function resetCurrentStep() {
    setTimeLeft(
      current.duration
    );

    setIsRunning(false);
  }

  function resetWorkout() {
    setIsRunning(false);

    setStepIndex(0);

    setTimeLeft(
      steps[0].duration
    );
  }

  function goNext() {
    setIsRunning(false);

    setStepIndex((index) =>
      Math.min(
        index + 1,
        steps.length - 1
      )
    );
  }

  function goBack() {
    setIsRunning(false);

    setStepIndex((index) =>
      Math.max(
        index - 1,
        0
      )
    );
  }

  function updateMovement(
    block,
    index,
    value
  ) {
    setMovements((prev) => ({
      ...prev,

      [block]:
        prev[block].map(
          (item, i) =>
            i === index
              ? value
              : item
        ),
    }));
  }

  function updateCardioMovement(
    block,
    index,
    value
  ) {
    setCardioMovements(
      (prev) => ({
        ...prev,

        [block]:
          prev[block].map(
            (item, i) =>
              i === index
                ? value
                : item
          ),
      })
    );
  }

  function updateDuration(
    field,
    value
  ) {
    setSettings((prev) => ({
      ...prev,
      [field]: Number(value),
    }));
  }

  function resetMovements() {
    setMovements(
      defaultMovements
    );

    setCardioMovements(
      defaultCardioMovements
    );

    setSettings(
      defaultSettings
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 p-4 text-white md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-neutral-400">
              Strength 3x3 Movements
            </p>

            <h1 className="text-3xl font-black md:text-5xl">
              Teaching Framework Timer
            </h1>

            <p className="mt-2 text-neutral-400">
              Week 1 • demos, transitions, resets, cardio, and cooldown included
            </p>
          </div>

          <AppButton
            onClick={() =>
              setShowSettings(
                !showSettings
              )
            }
          >
            {showSettings
              ? "Hide Setup"
              : "Edit Class Setup"}
          </AppButton>
        </header>

        {showSettings && (
          <AppCard className="p-5">

            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

              <div>
                <h2 className="text-xl font-bold">
                  Weekly Movement Setup
                </h2>

                <p className="text-sm text-neutral-400">
                  Update movement names for this device.
                </p>
              </div>

              <AppButton
                onClick={
                  resetMovements
                }
                variant="secondary"
              >
                Reset Setup
              </AppButton>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-2">

              <label className="space-y-2 rounded-2xl bg-neutral-950 p-4">

                <span className="block text-sm font-bold text-neutral-300">
                  Warm-Up Duration
                </span>

                <select
                  value={
                    settings.warmupDuration
                  }
                  onChange={(event) =>
                    updateDuration(
                      "warmupDuration",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-3 text-white outline-none focus:border-white"
                >
                  <option value={180}>
                    3 minutes
                  </option>

                  <option value={240}>
                    4 minutes
                  </option>

                  <option value={300}>
                    5 minutes
                  </option>
                </select>
              </label>

              <label className="space-y-2 rounded-2xl bg-neutral-950 p-4">

                <span className="block text-sm font-bold text-neutral-300">
                  Cooldown Duration
                </span>

                <select
                  value={
                    settings.cooldownDuration
                  }
                  onChange={(event) =>
                    updateDuration(
                      "cooldownDuration",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-3 text-white outline-none focus:border-white"
                >
                  <option value={180}>
                    3 minutes
                  </option>

                  <option value={240}>
                    4 minutes
                  </option>

                  <option value={300}>
                    5 minutes
                  </option>
                </select>
              </label>
            </div>

            <div className="grid gap-5 md:grid-cols-3">

              {[
                [
                  "upper",
                  "Upper Body",
                  "3 moves",
                ],

                [
                  "lower",
                  "Lower Body",
                  "4 moves",
                ],

                [
                  "core",
                  "Core",
                  "3 moves",
                ],
              ].map(
                ([
                  block,
                  label,
                  countLabel,
                ]) => (
                  <div
                    key={block}
                    className="space-y-3"
                  >
                    <div>
                      <h3 className="font-bold text-neutral-200">
                        {label}
                      </h3>

                      <p className="text-xs uppercase tracking-widest text-neutral-500">
                        {countLabel}
                      </p>
                    </div>

                    {movements[
                      block
                    ].map(
                      (
                        movement,
                        index
                      ) => (
                        <input
                          key={`${block}-${index}`}
                          value={
                            movement
                          }
                          onChange={(
                            event
                          ) =>
                            updateMovement(
                              block,
                              index,
                              event
                                .target
                                .value
                            )
                          }
                          className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-3 text-white outline-none focus:border-white"
                          placeholder={`${label} Movement ${
                            index + 1
                          }`}
                        />
                      )
                    )}
                  </div>
                )
              )}
            </div>

            <div className="mt-7 border-t border-neutral-800 pt-6">

              <div className="mb-4">

                <h3 className="text-lg font-bold text-neutral-200">
                  Cardio Setup
                </h3>

                <p className="text-sm text-neutral-400">
                  Edit the movements for all three cardio blocks.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-3">

                {[
                  {
                    key: "cardio1",
                    label:
                      "Cardio Block 1",
                    timing:
                      "20s • 20s • 20s",
                  },

                  {
                    key: "cardio2",
                    label:
                      "Cardio Block 2",
                    timing:
                      "20s • 20s • 20s",
                  },

                  {
                    key: "finalCardio",
                    label:
                      "Final Cardio",
                    timing:
                      "45s • 45s • 30s",
                  },
                ].map(
                  ({
                    key,
                    label,
                    timing,
                  }) => (
                    <div
                      key={key}
                      className="space-y-3 rounded-2xl bg-neutral-950 p-4"
                    >

                      <div>
                        <h4 className="font-bold text-neutral-200">
                          {label}
                        </h4>

                        <p className="text-xs uppercase tracking-widest text-neutral-500">
                          {timing}
                        </p>
                      </div>

                      {cardioMovements[
                        key
                      ].map(
                        (
                          movement,
                          index
                        ) => (
                          <input
                            key={`${key}-${index}`}
                            value={
                              movement
                            }
                            onChange={(
                              event
                            ) =>
                              updateCardioMovement(
                                key,
                                index,
                                event
                                  .target
                                  .value
                              )
                            }
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-3 text-white outline-none focus:border-white"
                            placeholder={`Cardio Movement ${
                              index + 1
                            }`}
                          />
                        )
                      )}
                    </div>
                  )
                )}
              </div>
            </div>
          </AppCard>
        )}

        <AppCard className="overflow-hidden">

          <div className="h-3 bg-neutral-800">

            <div
              className="h-full bg-white transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="grid gap-8 p-6 md:p-10 lg:grid-cols-[1.25fr_0.75fr]">

            <main className="space-y-5">

              <div className="flex flex-wrap items-center gap-3">

                <span className="rounded-full bg-white px-4 py-2 text-sm font-black text-neutral-950">
                  Step {stepIndex + 1} /{" "}
                  {steps.length}
                </span>

                <span className="rounded-full bg-neutral-800 px-4 py-2 text-sm text-neutral-300">
                  {current.block}
                </span>

                {current.round ? (
                  <span className="rounded-full bg-neutral-800 px-4 py-2 text-sm text-neutral-300">
                    Round{" "}
                    {current.round}
                  </span>
                ) : null}

                {current.movementNumber ? (
                  <span className="rounded-full bg-neutral-800 px-4 py-2 text-sm text-neutral-300">
                    Movement{" "}
                    {
                      current.movementNumber
                    }
                  </span>
                ) : null}
              </div>

              <section>
                <h2 className="text-4xl font-black leading-tight md:text-7xl">
                  {current.title}
                </h2>

                <p className="mt-4 text-lg text-neutral-300 md:text-2xl">
                  {current.note}
                </p>
              </section>

              <section
                className={`rounded-3xl p-6 text-center text-neutral-950 shadow-[0_0_60px_rgba(255,20,147,0.45)] transition-all duration-500 ${
                  current.type ===
                  "cardio"
                    ? "bg-lime-400"
                    : current.type ===
                        "transition" ||
                      current.type ===
                        "reset"
                    ? "bg-yellow-300"
                    : current.type ===
                      "cooldown"
                    ? "bg-cyan-300"
                    : "bg-pink-500"
                }`}
              >

                <div className="text-[5rem] font-black leading-none tracking-tight tabular-nums drop-shadow-[0_0_25px_rgba(255,255,255,0.8)] md:text-[10rem]">
                  {formatTime(
                    timeLeft
                  )}
                </div>

                <div className="mt-2 text-sm font-black uppercase tracking-[0.25em] text-neutral-800 md:text-lg">
                  {isRunning
                    ? "Running"
                    : "Paused"}
                </div>
              </section>

              <section className="grid grid-cols-2 gap-3 md:grid-cols-6">

                <AppButton
                  onClick={goBack}
                  variant="secondary"
                >
                  Back
                </AppButton>

                <button
                  onClick={() => {
                    setIsRunning(
                      (running) =>
                        !running
                    );

                    beep(
                      520,
                      0.08
                    );
                  }}
                  className="col-span-2 rounded-2xl bg-white px-4 py-4 text-base font-black text-neutral-950 transition hover:bg-neutral-200 active:scale-[0.98] md:col-span-2"
                  type="button"
                >
                  {isRunning
                    ? "Pause"
                    : "Start"}
                </button>

                <AppButton
                  onClick={goNext}
                  variant="secondary"
                >
                  Next
                </AppButton>

                <AppButton
                  onClick={
                    resetCurrentStep
                  }
                  variant="secondary"
                >
                  Reset Step
                </AppButton>

                <AppButton
                  onClick={() =>
                    setSoundOn(
                      (value) =>
                        !value
                    )
                  }
                  variant="secondary"
                >
                  {soundOn
                    ? "Sound On"
                    : "Muted"}
                </AppButton>
              </section>

              <AppButton
                onClick={
                  resetWorkout
                }
                variant="outline"
                wide
              >
                Reset Full Workout
              </AppButton>
            </main>

            <aside className="space-y-4">

              <AppCard className="bg-neutral-950 p-5 shadow-none">

                <h3 className="text-lg font-bold">
                  Up Next
                </h3>

                {next ? (
                  <div className="mt-3 rounded-2xl bg-neutral-900 p-4">

                    <p className="text-sm text-neutral-400">
                      {next.block}
                    </p>

                    <p className="text-2xl font-black">
                      {next.title}
                    </p>

                    <p className="mt-1 text-neutral-400">
                      {formatTime(
                        next.duration
                      )}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-neutral-400">
                    Workout complete.
                  </p>
                )}
              </AppCard>

              <AppCard className="bg-neutral-950 p-5 shadow-none">

                <h3 className="text-lg font-bold">
                  Class Flow
                </h3>

                <div className="mt-4 max-h-[520px] space-y-2 overflow-auto pr-1">

                  {steps.map(
                    (
                      step,
                      index
                    ) => (
                      <button
                        key={`${step.block}-${step.title}-${index}`}
                        onClick={() => {
                          setIsRunning(
                            false
                          );

                          setStepIndex(
                            index
                          );
                        }}
                        className={`w-full rounded-xl p-3 text-left transition ${
                          index ===
                          stepIndex
                            ? "bg-white text-neutral-950"
                            : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800"
                        }`}
                        type="button"
                      >

                        <div className="flex items-center justify-between gap-3">

                          <div>
                            <p className="text-xs uppercase tracking-widest opacity-70">
                              {
                                step.block
                              }
                            </p>

                            <p className="font-bold">
                              {
                                step.title
                              }
                            </p>
                          </div>

                          <p className="font-black tabular-nums">
                            {formatTime(
                              step.duration
                            )}
                          </p>
                        </div>
                      </button>
                    )
                  )}
                </div>
              </AppCard>
            </aside>
          </div>
        </AppCard>
      </div>
    </div>
  );
}
