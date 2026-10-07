# Synapse OS User Flow and Lifecycle

## 1. Introduction

The user journey in Synapse OS is entirely deterministic and highly structured. Because the system is designed for a single Master Admin operating in a high-stakes environment, error handling and edge cases are managed with absolute strictness. There is no "guest access" and no "password recovery" via the interface.

## 2. The Primary Lifecycle

### Phase 1: Boot and Initialization
- **Action:** The system server is brought online.
- **System State:** The client application loads the WebOS shell. The UI is completely locked down, displaying a minimalist welcome screen and a status indicator showing "Awaiting Calibration."
- **Background Processes:** WebSocket connection established; encryption keys exchanged; audio hardware initialized.

### Phase 2: Biometric Calibration
- **Action:** The system audibly and visually requests the Master Admin to provide the calibration phrase.
- **User Input:** The Admin speaks the phrase.
- **System Processing:** The Neural Engine processes the audio, extracts the frequency map, and creates the permanent Voice Print hash.
- **Confirmation:** System responds: *"Voice print registered. Secure vault engaged."* The UI transitions to the Idle/Listening state.

### Phase 3: Persistent State (Idle)
- **System State:** The UI is dark. The WebAudio API is actively recording into a rolling buffer but discarding data unless speech is detected.
- **Resource Management:** CPU and memory usage are minimized to ensure zero-latency readiness.

### Phase 4: Command Execution
- **User Input:** Admin speaks a command (e.g., "Synthesize portfolio delta").
- **System Processing:**
    1. Audio is captured and sent via WebSocket.
    2. Server compares audio to Voice Print hash.
    3. If match > 99.9%, command is passed to Generative Layer.
    4. Generative Layer parses intent and routes to Inference Layer.
    5. Inference Layer returns data.
- **Confirmation & Output:** System audibly confirms *"Action executed,"* and the UI displays the portfolio delta dashboard.

## 3. Edge Cases and Exception Handling

### 3.1 Unauthorized Voice Detected
- **Scenario:** The system detects speech, but the frequency map does not match the Master Admin's Voice Print.
- **System Action:** The system immediately discards the audio buffer. It does NOT provide any audible or visual "Access Denied" error message, as this could provide feedback to an attacker. It remains completely silent, logs the anomaly internally with a timestamp, and increments a threat counter.

### 3.2 Command Unrecognized or Ambiguous
- **Scenario:** The voice matches, but the Generative Layer cannot parse the intent with high confidence.
- **System Action:** System responds with a concise, high-fidelity prompt: *"Command ambiguous. Re-state parameters."* It does not attempt to guess or execute a partial command.

### 3.3 Network/Connection Failure
- **Scenario:** The WebSocket connection drops during operation.
- **System Action:** The client immediately clears all UI elements and displays a Crimson Alert indicator. It aggressively attempts to reconnect in the background while destroying any ephemeral keys held in memory.

### 3.4 Hardware Disconnect
- **Scenario:** The microphone is unplugged or fails.
- **System Action:** System detects the loss of the audio input stream and immediately executes an automatic "Lockdown" command, securing the vault and requiring a full system reboot and re-calibration to resume operations.
