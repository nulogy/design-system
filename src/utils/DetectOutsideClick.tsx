import React from "react";

type ClickRef = Node | React.RefObject<Node | null> | null | undefined;

type DetectOutsideClickProps = {
  onClick: (e: MouseEvent | TouchEvent) => void;
  clickRef: ClickRef | ClickRef[];
  children?: React.ReactNode;
};

/**
 * @deprecated use `useClickOutside` instead
 */
export default class DetectOutsideClick extends React.Component<DetectOutsideClickProps> {
  constructor(props: DetectOutsideClickProps) {
    super(props);

    this.handleOutsideClick = this.handleOutsideClick.bind(this);
  }

  componentDidMount() {
    document.addEventListener("click", this.handleOutsideClick);
    document.addEventListener("touchstart", this.handleOutsideClick);
  }

  componentWillUnmount() {
    document.removeEventListener("click", this.handleOutsideClick);
    document.removeEventListener("touchstart", this.handleOutsideClick);
  }

  handleOutsideClick(e: MouseEvent | TouchEvent) {
    const { onClick, clickRef } = this.props;
    const clickRefs = Array.isArray(clickRef) ? clickRef : [clickRef];
    const target = e.target as Node;

    if (clickRefs.every(clickedOutsideRef)) {
      onClick(e);
    }

    function clickedOutsideRef(ref: ClickRef) {
      if (ref) {
        if ("contains" in ref) {
          return !ref.contains(target) && ref !== target;
        }
        if (ref.current) {
          return !ref.current.contains(target);
        }
      }
      return false;
    }
  }

  render() {
    const { children } = this.props;

    return <>{children}</>;
  }
}
