import React, { useState, useRef } from "react";
import { sendAudioToServer } from "./../api";

const Recorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const mediaRecorderRef = useRef(null);
  const audioChunks = useRef([]);

  // Start recording
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    mediaRecorderRef.current = new MediaRecorder(stream, {
      mimeType: "audio/webm",
    });

    audioChunks.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      audioChunks.current.push(e.data);
    };

    mediaRecorderRef.current.start();
    setIsRecording(true);
  };

  // Stop recording and send to backend
  const stopRecording = async () => {
    mediaRecorderRef.current.stop();

    mediaRecorderRef.current.onstop = async () => {
      const audioBlob = new Blob(audioChunks.current, { type: "audio/webm" });
      const reader = new FileReader();

      reader.onloadend = async () => {
        const base64Audio = reader.result.split(",")[1];

        const response = await sendAudioToServer(base64Audio);

        if (response?.transcript) {
          setTranscript(response.transcript.text);
        }
      };

      reader.readAsDataURL(audioBlob);
    };

    setIsRecording(false);
  };

  return (
    <div style={styles.container}>
      <h1>Speech to Text</h1>

      {isRecording ? (
        <button style={styles.stopBtn} onClick={stopRecording}>
          ⏹ Stop Recording
        </button>
      ) : (
        <button style={styles.recordBtn} onClick={startRecording}>
          🎙 Start Recording
        </button>
      )}

      <div style={styles.outputBox}>
        <h3>Transcript:</h3>
        <p>{transcript || "Your text will appear here..."}</p>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: "40px", textAlign: "center", fontFamily: "Arial" },
  recordBtn: {
    padding: "12px 20px",
    background: "red",
    color: "white",
    borderRadius: "8px",
    cursor: "pointer",
    border: "none",
    fontSize: "16px",
  },
  stopBtn: {
    padding: "12px 20px",
    background: "green",
    color: "white",
    borderRadius: "8px",
    cursor: "pointer",
    border: "none",
    fontSize: "16px",
  },
  outputBox: {
    marginTop: "30px",
    padding: "20px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    background: "#fafafa",
  },
};

export default Recorder;