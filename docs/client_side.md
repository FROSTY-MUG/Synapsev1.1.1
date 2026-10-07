# Client-Side Application

The client-side acts as a secure terminal relaying voice and data securely to the neural engine.

## Technologies
- WebSockets for real-time voice streaming.
- WebAudio API for low-latency voice capture.
- Encrypted local storage for temporary session keys.

## Security
No processing is done on the client. The client is merely an interface; all logic and authentication occur in the secure backend vault.
