/** Marks a portal that still shows made-up entries, so nobody mistakes them for real bookings or tasks. */
const SampleNotice = ({ children }) => (
  <p className="sample-notice" role="note"><strong>Sample data.</strong> {children}</p>
);

export default SampleNotice;
