use serde::{Deserialize, Serialize};

// The apps' own seed, so an id is the same sensor in LOCAL and LIVE: a sort
// captured in one feed is replayed by id on the other.
const SEED: &str = include_str!("../../packages/sensor-core/src/sensor_readings.json");

// Same ±8% spread as the generator and sensor-core's sensorReadings.ts.
const MAX_DRIFT: f64 = 0.08;

#[derive(Clone, Copy, Debug, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum SensorType {
    Temperature,
    Humidity,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Sensor {
    pub id: u32,
    pub name: String,
    pub sensor_id: String,
    pub r#type: SensorType,
    pub unit: String,
    pub current_reading: f64,
    pub deviation_percent: f64,
    // What deviation_percent measures against; the app recovers the same
    // value client-side, so it stays out of the JSON.
    #[serde(skip)]
    pub baseline: f64,
}

/// The seed's sensors, each with the baseline its deviation is measured from.
pub fn seed_sensors() -> serde_json::Result<Vec<Sensor>> {
    let mut sensors: Vec<Sensor> = serde_json::from_str(SEED)?;
    for sensor in &mut sensors {
        sensor.baseline = sensor.current_reading / (1.0 + sensor.deviation_percent / 100.0);
    }
    Ok(sensors)
}

/// Draws each sensor a new reading within ±8% of its baseline and recomputes
/// its deviation from it, like the app's local feed tick.
pub fn apply_tick(sensors: &mut [Sensor]) {
    for sensor in sensors {
        let drift = rand::random_range(-MAX_DRIFT..=MAX_DRIFT);
        sensor.current_reading = round2(sensor.baseline * (1.0 + drift));
        sensor.deviation_percent = deviation(sensor.current_reading, sensor.baseline);
    }
}

fn deviation(reading: f64, baseline: f64) -> f64 {
    round2((reading - baseline) / baseline * 100.0)
}

// The JS side's `parseFloat(x.toFixed(2))`.
fn round2(value: f64) -> f64 {
    (value * 100.0).round() / 100.0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn seed_sensors_have_the_baseline_of_their_deviation() {
        for sensor in seed_sensors().unwrap() {
            assert_eq!(
                deviation(sensor.current_reading, sensor.baseline),
                sensor.deviation_percent
            );
        }
    }

    #[test]
    fn apply_tick_only_moves_the_reading_and_its_deviation() {
        let before = seed_sensors().unwrap();
        let mut after = before.clone();

        apply_tick(&mut after);

        for (old, new) in before.iter().zip(&after) {
            assert_eq!(new.id, old.id);
            assert_eq!(new.name, old.name);
            assert_eq!(new.sensor_id, old.sensor_id);
            assert_eq!(new.r#type, old.r#type);
            assert_eq!(new.unit, old.unit);
            assert_eq!(new.baseline, old.baseline);

            // 0.005 covers rounding the reading to 2 decimals.
            let spread = new.baseline * MAX_DRIFT + 0.005;
            assert!((new.current_reading - new.baseline).abs() <= spread);
            assert_eq!(
                new.deviation_percent,
                deviation(new.current_reading, new.baseline)
            );
        }
    }

    #[test]
    fn sensor_json_matches_the_app_shape() {
        let sensor = &seed_sensors().unwrap()[0];
        let json = serde_json::to_value(sensor).unwrap();

        let mut keys: Vec<&str> = json
            .as_object()
            .unwrap()
            .keys()
            .map(String::as_str)
            .collect();
        keys.sort_unstable();
        assert_eq!(
            keys,
            [
                "currentReading",
                "deviationPercent",
                "id",
                "name",
                "sensorId",
                "type",
                "unit"
            ]
        );
        assert!(["temperature", "humidity"].contains(&json["type"].as_str().unwrap()));
    }
}
