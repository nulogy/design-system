import type React from "react";
import { useTranslation } from "react-i18next";
import { ControlIcon } from "../../../Button";
import { Flex } from "../../../Flex";
import { useLocale } from "../../../NDSProvider/LocaleContext";
import { Text } from "../../../Type";
import { localizedFormat } from "../../../utils/localized-date-fns";

type Props = {
  date: Date;
  decreaseMonth: React.MouseEventHandler<HTMLButtonElement>;
  increaseMonth: React.MouseEventHandler<HTMLButtonElement>;
  prevMonthButtonDisabled: boolean;
  nextMonthButtonDisabled: boolean;
  locale?: string;
  /** Pass -1 to keep the month buttons out of the tab order. */
  buttonTabIndex?: number;
};

export function DatePickerHeader({
  date,
  decreaseMonth,
  increaseMonth,
  prevMonthButtonDisabled,
  nextMonthButtonDisabled,
  locale,
  buttonTabIndex,
}: Props) {
  const { t } = useTranslation();
  const { locale: contextLocale } = useLocale();
  const resolvedLocale = locale ?? contextLocale;

  return (
    <Flex justifyContent="space-between" alignItems="center" py="half" px="x1">
      <ControlIcon
        icon="leftArrow"
        label={t("go to previous month")}
        onClick={decreaseMonth}
        disabled={prevMonthButtonDisabled}
        tabIndex={buttonTabIndex}
      />
      <Text
        fontWeight="bold"
        color="blackBlue"
        px="x1"
        ml="half"
        fontSize="large"
        style={{ textTransform: "capitalize" }}
      >
        {localizedFormat(date, "MMMM yyyy", resolvedLocale)}
      </Text>
      <ControlIcon
        icon="rightArrow"
        label={t("go to next month")}
        onClick={increaseMonth}
        disabled={nextMonthButtonDisabled}
        tabIndex={buttonTabIndex}
      />
    </Flex>
  );
}
