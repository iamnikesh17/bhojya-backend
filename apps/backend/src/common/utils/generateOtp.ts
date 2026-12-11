export function generateOtp() {
  const bypassOtp = process.env.BYPASS_OTP === "__dangerously_true__";

  return bypassOtp
    ? "88888"
    : Math.floor(10000 + Math.random() * 90000).toString();
}
