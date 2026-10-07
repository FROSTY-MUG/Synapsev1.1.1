# User Flow

1. **System Initialization:** System boots and displays a minimalist welcome screen.
2. **Voice Calibration:** System requests a voice sample to calibrate neural frequency.
3. **Authentication:** User speaks the calibration phrase. System verifies and registers the Master Admin.
4. **Persistent State:** System enters silent, persistent listening mode.
5. **Command Execution:** User issues a command.
    - If unauthorized frequency -> Access Denied.
    - If authorized -> System responds ("Action executed") and routes to Generative, Inference, or Agentic layer.
