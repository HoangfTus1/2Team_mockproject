export default function HaloSpinner({ large = false }) {
  return <span className={`halo${large ? ' halo--large' : ''}`} aria-hidden="true" />;
}