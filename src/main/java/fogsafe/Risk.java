package fogsafe;

/** Simple visibility categories; the app is advisory, not a road safety guarantee. */
public record Risk(String level, String title, String advice) {
    public static Risk assess(double visibilityMetres) {
        if (!Double.isFinite(visibilityMetres) || visibilityMetres < 0 || visibilityMetres > 100000)
            throw new IllegalArgumentException("Visibility must be between 0 and 100,000 metres.");
        if (visibilityMetres < 50)
            return new Risk("severe", "Very dense fog", "Avoid or postpone travel if possible. Check official alerts.");
        if (visibilityMetres < 200)
            return new Risk("high", "Dense fog", "Consider delaying your trip. If travelling, slow down and use low-beam lights.");
        if (visibilityMetres < 500)
            return new Risk("elevated", "Moderate fog", "Allow more time, increase following distance, and check local conditions.");
        if (visibilityMetres < 1000)
            return new Risk("caution", "Shallow fog", "Stay alert and check visibility before leaving.");
        return new Risk("lower", "Lower visibility-related risk", "Check road conditions and official advisories before leaving.");
    }
}
