/**
 * HDLmReactEleven short summary.
 *
 * HDLmReactEleven description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The HDLmReactEleven class is not used to create any objects. It contains
   all of the React code used by the website offers adder (HDLmWebsiteOffersAdder).
   No hooks are used. The caller keeps all of the state and renders again
   (using renderReact) when the state changes. */
class HDLmReactEleven {
  /* Build a React button element. A disabled button is grayed out. */
  static buildButtonElement(idValue, buttonText, onClickFunction, disabledValue, titleText) {
    let buttonStyle = {
      'borderRadius': '25px',
      'margin': '2px 6px 2px 0px',
      'padding': '10px 20px',
      'backgroundColor': disabledValue ? '#cccccc' : '#007bff',
      'color': disabledValue ? '#666666' : 'white',
      'border': 'none',
      'cursor': disabledValue ? 'not-allowed' : 'pointer'
    };
    let propsValue = {
      'id': idValue,
      'type': 'button',
      'onClick': onClickFunction,
      'disabled': disabledValue,
      'title': titleText,
      'style': buttonStyle
    };
    return React.createElement('button', propsValue, buttonText);
  }
  /* Build a React checkbox element with a label. The checkbox is uncontrolled
     so the browser maintains its checked state regardless of URL entry. */
  static buildCheckboxElement(idValue, labelText, onChangeFunction, titleText) {
    let inputProps = {
      'type': 'checkbox',
      'id': idValue,
      'defaultChecked': false,
      'onChange': onChangeFunction,
      'title': titleText
    };
    let inputElement = React.createElement('input', inputProps);
    let labelProps = {
      'htmlFor': idValue,
      'title': titleText
    };
    let labelElement = React.createElement('label', labelProps, labelText);
    return React.createElement('div', null, inputElement, labelElement);
  }
  /* Build a React heading element */
  static buildHeadingElement(tagValue, headingText) {
    return React.createElement(tagValue, null, headingText);
  }
  /* Build a React single-line input element. The input is uncontrolled
     so that rendering again never changes what the user has typed. */
  static buildInputElement(idValue, initialValue, onChangeFunction, onKeyDownFunction, titleText, autoFocusValue) {
    let inputStyle = {
      'display': 'block',
      'margin': '0px'
    };
    let propsValue = {
      'type': 'text',
      'id': idValue,
      'size': 80,
      'autoFocus': autoFocusValue,
      'autoComplete': 'off',
      'spellCheck': false,
      'defaultValue': initialValue,
      'onChange': onChangeFunction,
      'onKeyDown': onKeyDownFunction,
      'title': titleText,
      'style': inputStyle
    };
    return React.createElement('input', propsValue);
  }
  /* Build a React label element shown on top of its input with no vertical gap */
  static buildLabelElement(forValue, labelText, titleText) {
    let labelStyle = {
      'display': 'block',
      'margin': '0px',
      'fontWeight': 'bold'
    };
    let propsValue = {
      'htmlFor': forValue,
      'title': titleText,
      'style': labelStyle
    };
    return React.createElement('label', propsValue, labelText);
  }
  /* Build a left-aligned spinner element that rotates continuously */
  static buildSpinnerElement(idValue) {
    let cssText = '@keyframes HDLmReactElevenSpin { ' +
                  'from { transform: rotate(0deg); } ' +
                  'to { transform: rotate(360deg); } }';
    let styleElement = React.createElement('style', null, cssText);
    let spinnerStyle = {
      'width': '32px',
      'height': '32px',
      'border': '4px solid #cccccc',
      'borderTopColor': '#007bff',
      'borderRadius': '50%',
      'animation': 'HDLmReactElevenSpin 1s linear infinite'
    };
    let spinnerProps = {
      'id': idValue,
      'role': 'status',
      'aria-label': 'Working',
      'style': spinnerStyle
    };
    let spinnerElement = React.createElement('div', spinnerProps);
    let containerStyle = {
      'textAlign': 'left'
    };
    return React.createElement('div', { 'style': containerStyle }, styleElement, spinnerElement);
  }
  /* Build a React multi-line text area element */
  static buildTextAreaElement(idValue, initialValue, placeholderText, onChangeFunction, numberOfRows, numberOfCols, titleText) {
    let textAreaStyle = {
      'display': 'block',
      'margin': '0px'
    };
    let propsValue = {
      'id': idValue,
      'rows': numberOfRows,
      'cols': numberOfCols,
      'placeholder': placeholderText,
      'defaultValue': initialValue,
      'onChange': onChangeFunction,
      'title': titleText,
      'style': textAreaStyle
    };
    return React.createElement('textarea', propsValue);
  }
  /* Build a React text element */
  static buildTextElement(tagValue, propsValue, textString) {
    return React.createElement(tagValue, propsValue, textString);
  }
  /* Get and return the React root container for a DOM element ID */
  static getRootContainer(idValue) {
    let container = document.getElementById(idValue);
    return ReactDOM.createRoot(container);
  }
  /* Put one or more React elements in a div spaced down by marginTopValue pixels */
  static putElementsInDiv(marginTopValue, elements) {
    let divStyle = {
      'marginTop': marginTopValue + 'px'
    };
    return React.createElement('div', { 'style': divStyle }, ...elements);
  }
  /* Put one or more React elements in a React fragment */
  static putElementsInFragment(elements) {
    return React.createElement(React.Fragment, null, ...elements);
  }
  /* Render React elements in the React root passed by the caller */
  static renderReact(rootObj, appElements) {
    rootObj.render(appElements);
  }
}
