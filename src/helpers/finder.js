export const findOptionById = (options, id) => {
  return options.find((option) => String(option.id) === String(id));
};
