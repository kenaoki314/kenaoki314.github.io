# AOKI-01 flight controller

## Frames and coordinates

The simulation runs in artistic scene units. World Y is up. The glTF nose points down local +X. Thrust moves the vehicle forward, while exhaust projects toward −X. Local +Y is dorsal. Distances, speeds, exhaust and transfers are for visualization. They do not represent mission predictions.

The scene advances the controller in steps no longer than 22 ms. The pilot, planner and attitude controller are independent of React and the browser. React receives phase changes. Mesh transforms, camera and shader parameters live in the animation loop.

## Autopilot

1. IDLE_ORBIT follows the configured starting world. A hash route identifies the target. Direct page loads open at the destination. In-session selections create TARGET_ACQUIRED or RETURN_HOME.
2. TrajectoryPlanner samples the moving destination, predicts the insertion position and checks curved paths against the configured bodies. An outgoing velocity term carries momentum across a retarget. If no path reaches the desired clearance, the planner keeps the best sampled clearance. The collision guard projects the shuttle outside solid bodies. Rings and the decorative belt have no collision volume.
3. DEPARTURE_ALIGNMENT interpolates the current orientation toward the departure tangent. DEPARTURE_BURN follows a raised-cosine velocity ramp. COAST advances at a constant path parameter rate with engines off. The bent path approximates gravitational steering. Speed in scene units can vary on curved sections.
4. In BRAKING_ALIGNMENT a smooth half-turn changes orientation independently of translation. DECELERATION_BURN faces opposite the path tangent and eases toward the target frame. INSERTION blends into the parking motion and carries any remaining frame time into PARKING_ORBIT. Skipping finishes the transfer immediately. Reduced motion uses instant travel.
5. MANUAL_CONTROL uses inertial world velocities. W accelerates, Shift increases thrust, S damps velocity, A/D yaw and Q/E roll. Drag to steer. Space stabilizes. R or Escape replans to the active destination. Use Destinations to redirect the autopilot or Home to return to the system.

## Editing and testing

- In src/config/flight.ts, minSeconds, maxSeconds and secondsPerUnit define nominal transfer duration. align, accelerate, flip, brake and insert are fractions of that duration. Keep their sum below one so a coast interval remains. Keep align above 0.04 for acquisition.
- parkingRate controls orbital motion in radians per simulation second. The UI transfer multiplier accelerates the full flight clock including planetary motion. The orbital multiplier changes only orbital motion. Pause freezes orbital time, while transfer progress and manual inputs still work.
- chase, side and coast are camera distances in ship lengths. Cinematic shots track the velocity frame during the flip. Auto chooses between cinematic, system and arrival compositions. Drag or zoom to take control. Reset camera restores the composed view.
- EngineEffects uses burn intensity and angular velocity, with an emissive core and additive plume. Sound is synthesized locally after a user gesture. The cabin, vibration and feedback values set gain levels.
- Run `node --test tests/flight.test.mjs` under Node 24. Verify the departure, dark coast, flip and arrival in a browser too. Controller tests cannot detect missing pixels or camera framing issues.
