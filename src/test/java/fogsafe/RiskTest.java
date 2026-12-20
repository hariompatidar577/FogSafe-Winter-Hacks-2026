package fogsafe;

public class RiskTest {
    public static void main(String[] args) {
        check(0, "severe"); check(49.9, "severe"); check(50, "high"); check(199.9, "high");
        check(200, "elevated"); check(499.9, "elevated"); check(500, "caution");
        check(999.9, "caution"); check(1000, "lower"); check(100000, "lower");
        for (double m : new double[]{-1,100001,Double.NaN,Double.POSITIVE_INFINITY}) {
            try { Risk.assess(m); throw new AssertionError("Accepted invalid input " + m); }
            catch (IllegalArgumentException expected) { }
        }
        System.out.println("PASS: 14 boundary and invalid-input checks.");
    }
    private static void check(double m, String expected){
        if (!Risk.assess(m).level().equals(expected)) throw new AssertionError(m + " expected " + expected);
    }
}
