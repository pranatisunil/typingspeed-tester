import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import confetti from "canvas-confetti";

const sampleText =
    "The quick brown fox jumps over the lazy dog near the river bank.";

function TypingSpeedTester() {
    const [input, setInput] = useState<string>("");
    const [timeLeft, setTimeLeft] = useState<number>(30);
    const [testStarted, setTestStarted] = useState<boolean>(false);
    const [testEnded, setTestEnded] = useState<boolean>(false);
    const [wpm, setWpm] = useState<number>(0);

    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (testStarted && timeLeft > 0) {
            timerRef.current = window.setTimeout(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        }

        if (timeLeft === 0 && testStarted) {
            endTest(false);
        }

        return () => {
            if (timerRef.current !== null) {
                clearTimeout(timerRef.current);
            }
        };
    }, [testStarted, timeLeft]);

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;

        if (!testStarted) {
            setTestStarted(true);
        }

        if (!testEnded) {
            setInput(value);
        }

        if (value.trim() === sampleText.trim()) {
            endTest(true, value);
        }
    };

    const endTest = (completed: boolean, finalInput?: string) => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
        }

        setTestEnded(true);
        setTestStarted(false);

        const textToMeasure = finalInput ?? input;
        const wordsTyped = textToMeasure.trim().split(/\s+/).filter(Boolean).length;

        const elapsedSeconds = completed ? Math.max(1, 30 - timeLeft) : 30;
        const minutes = elapsedSeconds / 60;
        const calculatedWpm = Math.round(wordsTyped / minutes);

        setWpm(calculatedWpm);

        if (completed) {
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
            });
        }
    };

    const resetTest = () => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
        }

        setInput("");
        setTimeLeft(30);
        setTestStarted(false);
        setTestEnded(false);
        setWpm(0);
    };

    const matchedText = sampleText.slice(0, input.length);
    const isCorrectSoFar = input === matchedText;

    return (
        <div className="page">
            <div className="card">
                <h1>Typing Speed Tester</h1>
                <p className="subtitle">
                    This demo uses the <code>canvas-confetti</code> library to celebrate
                    when the typing test is completed.
                </p>

                <div className="info-row">
                    <div className="info-box">
                        <span className="label">Time Left</span>
                        <span className="value">{timeLeft}s</span>
                    </div>

                    <div className="info-box">
                        <span className="label">Status</span>
                        <span className="value">
              {testEnded
                  ? "Finished"
                  : testStarted
                      ? "Typing..."
                      : "Not started"}
            </span>
                    </div>
                </div>

                <div className="text-section">
                    <h2>Type this text:</h2>
                    <p className="sample-text">{sampleText}</p>
                </div>

                <textarea
                    value={input}
                    onChange={handleChange}
                    disabled={testEnded}
                    placeholder="Start typing here..."
                    rows={6}
                    className="typing-box"
                />

                <p className={`feedback ${input.length === 0 ? "" : isCorrectSoFar ? "correct" : "incorrect"}`}>
                    {input.length === 0
                        ? "Start typing to begin the timer."
                        : isCorrectSoFar
                            ? "You are typing correctly so far."
                            : "Your typed text does not match the sample text."}
                </p>

                {testEnded && (
                    <div className="result-box">
                        <h2>Your WPM: {wpm}</h2>
                        <p>
                            {input.trim() === sampleText.trim()
                                ? "Nice job — confetti was triggered with canvas-confetti."
                                : "Time ran out, but your speed was still calculated."}
                        </p>
                    </div>
                )}

                <button onClick={resetTest} className="reset-button">
                    Reset Test
                </button>
            </div>
        </div>
    );
}

export default TypingSpeedTester;