import type { IconName } from "@nulogy/icons";
import { type ControlProps, components, type GroupBase, type MenuProps, type Props } from "react-select";
import { InputIcon } from "../Icon/Icon";

export {
  SelectClearIndicator,
  SelectContainer,
  SelectDropdownIndicator,
  SelectInput,
  SelectMultiValue,
} from "../Select/SelectComponents";
export { SelectOption } from "../Select/SelectOption";

interface CustomSelectProps<Option, IsMulti extends boolean, Group extends GroupBase<Option>>
  extends Props<Option, IsMulti, Group> {
  iconLeft?: IconName | "loading";
}

export const SelectControl = <Option, IsMulti extends boolean, Group extends GroupBase<Option>>({
  isFocused,
  children,
  ...props
}: ControlProps<Option, IsMulti, Group> & {
  selectProps: CustomSelectProps<Option, IsMulti, Group>;
}) => {
  return (
    <div data-testid="select-control">
      <components.Control className={isFocused ? "nds-select--is-focused" : null} isFocused={isFocused} {...props}>
        {props.selectProps.iconLeft && <InputIcon left="x1" icon={props.selectProps.iconLeft} size="x3" />}
        {children}
      </components.Control>
    </div>
  );
};

export const SelectMenu = <Option, IsMulti extends boolean, Group extends GroupBase<Option>>(
  props: MenuProps<Option, IsMulti, Group>,
) => {
  if (!props.selectProps.inputValue && props.options.length === 0) {
    return null;
  }

  return (
    <div data-testid="select-dropdown">
      <components.Menu {...props}>{props.children}</components.Menu>
    </div>
  );
};
