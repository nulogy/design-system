import { registerLocale } from "react-datepicker";
import { NDS_TO_DATE_FN_LOCALES_MAP } from "../locales.const";

export const registerDatePickerLocales = () => {
  for (const [locale, dateFnsLocale] of Object.entries(NDS_TO_DATE_FN_LOCALES_MAP)) {
    registerLocale(locale, dateFnsLocale);
  }
};
