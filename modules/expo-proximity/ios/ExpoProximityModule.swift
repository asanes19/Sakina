import ExpoModulesCore
import UIKit

/**
 * Exposes iOS proximity monitoring (UIDevice) to React Native.
 *
 * - `isAvailable`        -> Bool: whether the device supports proximity monitoring.
 * - `startMonitoring`    -> Bool: enables monitoring; false if it couldn't be enabled.
 * - `stopMonitoring`     -> Void: disables monitoring and removes observers.
 * - `getProximityState`  -> Bool: current state (true = covered).
 * - event `onProximityChange` { covered: Bool } on every change + once on start.
 *
 * All UIKit access is marshalled onto the main thread.
 */
public class ExpoProximityModule: Module {
  private var isObserving = false

  public func definition() -> ModuleDefinition {
    Name("ExpoProximity")

    Events("onProximityChange")

    Function("isAvailable") { () -> Bool in
      return self.onMain {
        let device = UIDevice.current
        let wasEnabled = device.isProximityMonitoringEnabled
        device.isProximityMonitoringEnabled = true
        let available = device.isProximityMonitoringEnabled
        // Restore the previous state if we weren't already monitoring.
        if !wasEnabled {
          device.isProximityMonitoringEnabled = false
        }
        return available
      }
    }

    Function("startMonitoring") { () -> Bool in
      return self.onMain { self.startInternal() }
    }

    Function("stopMonitoring") {
      self.onMain { self.stopInternal() }
    }

    Function("getProximityState") { () -> Bool in
      return self.onMain { UIDevice.current.proximityState }
    }

    OnDestroy {
      self.onMain { self.stopInternal() }
    }
  }

  private func startInternal() -> Bool {
    let device = UIDevice.current
    device.isProximityMonitoringEnabled = true

    // If the device doesn't support it, the flag stays false.
    guard device.isProximityMonitoringEnabled else {
      return false
    }

    if !isObserving {
      NotificationCenter.default.addObserver(
        self,
        selector: #selector(proximityChanged),
        name: UIDevice.proximityStateDidChangeNotification,
        object: device
      )
      isObserving = true
    }

    // Emit the current state immediately so JS has an initial value.
    self.sendEvent("onProximityChange", ["covered": device.proximityState])
    return true
  }

  private func stopInternal() {
    let device = UIDevice.current
    if isObserving {
      NotificationCenter.default.removeObserver(
        self,
        name: UIDevice.proximityStateDidChangeNotification,
        object: device
      )
      isObserving = false
    }
    device.isProximityMonitoringEnabled = false
  }

  @objc private func proximityChanged() {
    let covered = UIDevice.current.proximityState
    self.sendEvent("onProximityChange", ["covered": covered])
  }

  /// Run a block on the main thread and return its result, deadlock-safe.
  private func onMain<T>(_ block: () -> T) -> T {
    if Thread.isMainThread {
      return block()
    }
    return DispatchQueue.main.sync(execute: block)
  }
}
