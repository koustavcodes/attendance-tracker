export const toISOString = (date) => {
  return date.toISOString().split('T')[0];
};

export const getTodayString = () => {
  return toISOString(new Date());
};