export type DailyCount = {
  date: string;
  count: number;
};

export type OptionCount = {
  option: string;
  count: number;
};

export type ChoiceStatDTO = {
  fieldId: string;
  label: string;
  answered: number;
  options: OptionCount[];
};

export type FormStatsDTO = {
  totalSubmissions: number;
  daily: DailyCount[];
  choices: ChoiceStatDTO[];
};

export type CsvExportDTO = {
  filename: string;
  content: string;
};
