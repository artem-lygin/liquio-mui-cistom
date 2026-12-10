// BL-566: mock import errors for the missing-translation-keys dialog.
// This fork's backend doesn't check translation keys, so there's no real import that triggers it.
const POC_ELEMENTS = [
  { elementId: 'task-1610335001', elementName: 'Нова задача' },
  { elementId: 'task-1610335002', elementName: 'Заява на отримання довідки' },
  { elementId: 'event-1610335003', elementName: 'Повідомлення заявнику' },
  {
    elementId: 'task-1610335004',
    elementName:
      'Перевірка поданих документів відповідальною особою структурного підрозділу та формування відповіді заявнику'
  }
];

// Long keys to test wrapping, mixed into the first rows so they show in both PoC sizes.
const POC_LONG_KEYS = [
  'LANG_WORKFLOW_161033_TASK_1610335002_APPLICATION_FOR_CERTIFICATE_STEP_PERSONAL_DATA_FIELD_REGISTRATION_ADDRESS_HELPER_TEXT',
  'LANG_CUSTOM_INTERFACE_REGISTRY_OF_ISSUED_PERMITS_TABLE_COLUMN_DATE_OF_LAST_MODIFICATION_BY_RESPONSIBLE_OFFICER_TOOLTIP',
  'LANG_TEST_BL566_A_KEY_WITHOUT_ANY_NATURAL_BREAK_POINTS_THAT_KEEPS_GOING_AND_GOING_UNTIL_IT_FILLS_SEVERAL_LINES_OF_THE_COLUMN_FOR_SURE'
];

export const pocMissingKeyErrors = (count) => {
  const errors = Array.from({ length: count }, (_, index) => ({
    type: 'localization-key',
    key:
      index % 2 === 1 && POC_LONG_KEYS[(index - 1) / 2]
        ? POC_LONG_KEYS[(index - 1) / 2]
        : `LANG_TEST_BL566_MISSING_${index + 1}`,
    workflowId: 161033,
    ...POC_ELEMENTS[index % POC_ELEMENTS.length]
  }));
  // Shared keys: a short one and a long one, each used in a second element too.
  errors.push({ ...errors[0], ...POC_ELEMENTS[2] });
  errors.push({ ...errors[1], ...POC_ELEMENTS[3] });
  return errors;
};

export default pocMissingKeyErrors;
