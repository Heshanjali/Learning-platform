export const RoleBadge = ({ role }) => {
  return <span className={`badge badge-${role}`}>{role}</span>;
};

export const StatusBadge = ({ status }) => {
  return <span className={`badge badge-${status}`}>{status}</span>;
};
