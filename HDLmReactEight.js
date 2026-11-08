/**
 * HDLmReactEight short summary.
 *
 * HDLmReactEight description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The HDLmReactEight class is not used to create any objects.
   However, it does contain the code for creating and using React
   for the webpage improvements improver. No React code outside of 
   this class is used by the webpage improvements improver. */ 
class HDLmReactEight {    
  /* Build a React break element and return the React 
     break element to the caller */
  static buildBreakElement() {
    let breakElement = React.createElement('br', null); 
    return breakElement;
  }
  /* Build a React button element using values passed by the caller 
     and return the React button element to the caller. A disabled 
     button is grayed out and does nothing when it is clicked. */
  static buildButtonElement(idValue, 
                            buttonText, 
                            buttonRoutine, 
                            disabledValue, 
                            titleText) {
    let buttonStyle = {
      'borderRadius': '25px',
      'margin': '2px 1px',
      'padding': '10px 20px',
      'backgroundColor': disabledValue ? '#cccccc' : '#007bff',
      'color': disabledValue ? '#666666' : 'white',
      'border': 'none',
      'cursor': disabledValue ? 'not-allowed' : 'pointer'
    };
    let propsValue = {
      'id': idValue,
      'type': 'button',
      'onClick': buttonRoutine,
      'disabled': disabledValue,
      'style': buttonStyle,
      'title': titleText
    };
    let buttonElement = React.createElement('button', propsValue, buttonText);
    return buttonElement;
  }
  /* Build a row of React buttons. The buttons are passed by the 
     caller. The buttons are spaced down from the element above 
     them. The row element is returned to the caller. */
  static buildButtonsRowElement(buttonElements) {
    let rowStyle = {
      'display': 'flex',
      'flexWrap': 'wrap',
      'marginTop': '16px'
    };
    let rowElement = HDLmReactEight.putElementsInDiv({ 'style': rowStyle }, buttonElements);
    return rowElement;
  }
  /* Build a React checkbox element with a label. The checkbox is 
     controlled by the checked value passed by the caller. The 
     element is returned to the caller. */
  static buildCheckboxWLabel(idValue, 
                             labelText, 
                             checkedValue, 
                             onChangeFunction, 
                             titleText) {
    let checkboxProps = {
      'type': 'checkbox',
      'id': idValue,
      'checked': checkedValue,
      'onChange': onChangeFunction
    };
    let checkboxElement = React.createElement('input', checkboxProps);
    let labelProps = {
      'htmlFor': idValue,
      'title': titleText
    };
    let labelElement = React.createElement('label', labelProps, labelText);
    let divStyle = { 'marginTop': '16px' };
    let divElement = HDLmReactEight.putElementsInDiv({ 'style': divStyle },
                                                     [checkboxElement, labelElement]);
    return divElement;
  }
  /* Build the React table that shows the list of improvements. 
     If the list is empty (or does not exist), a short message 
     is built instead of the table. The handlers object has one
     function for each kind of event. Each function is passed the 
     zero-based index of the improvement. The element is returned
     to the caller. */
  static buildImprovementsElement(improvementsArray, labelsObj, handlersObj) {
    let marginStyle = { 'marginTop': '16px' };
    if (improvementsArray == null || improvementsArray.length == 0) {
      let messageElement = React.createElement('div', 
                                               { 'style': marginStyle }, 
                                               labelsObj['noImprovements']);
      return messageElement;
    }
    /* The 'Yes', 'Not', and 'wanted' labels share the same font 
       properties. The 'wanted' label is always bold. */
    let labelFontStyle = {
      'fontFamily': 'inherit',
      'fontSize': 'inherit',
      'fontStyle': 'normal',
      'fontWeight': 'bold',
      'textAlign': 'center',
      'padding': '2px 8px'
    };
    let yesStyle = Object.assign({}, labelFontStyle, { 'borderBottom': 'none' });
    let notStyle = Object.assign({}, labelFontStyle, { 'borderBottom': 'none' });
    let wantedStyle = Object.assign({}, labelFontStyle, { 'borderTop': 'none' });
    let deleteStyle = Object.assign({}, labelFontStyle, { 'verticalAlign': 'bottom' });
    let improvementStyle = Object.assign({}, labelFontStyle, {
      'textAlign': 'left',
      'verticalAlign': 'bottom'
    });
    /* The 'Yes' and 'Not' labels are followed by 'wanted'. No 
       line is drawn between them. The 'Delete' and 'Improvement'
       labels span both header rows and sit on top of the buttons 
       and the improvement text. */
    let yesElement = React.createElement('th', { 'style': yesStyle }, labelsObj['yes']);
    let notElement = React.createElement('th', { 'style': notStyle }, labelsObj['not']);
    let deleteElement = React.createElement('th', 
                                            { 'rowSpan': 2, 'style': deleteStyle }, 
                                            labelsObj['delete']);
    let improvementElement = React.createElement('th', 
                                                 { 'rowSpan': 2, 'style': improvementStyle }, 
                                                 labelsObj['improvement']);
    let wantedElement = React.createElement('th', 
                                            { 'colSpan': 2, 'style': wantedStyle }, 
                                            labelsObj['wanted']);
    let headerRowOneElement = React.createElement('tr', 
                                                  null, 
                                                  yesElement, 
                                                  notElement, 
                                                  deleteElement, 
                                                  improvementElement);
    let headerRowTwoElement = React.createElement('tr', null, wantedElement);
    let headElement = React.createElement('thead', null, headerRowOneElement, headerRowTwoElement);
    let rowElements = [];
    let index = 0;
    while (index < improvementsArray.length) {
      let rowElement = HDLmReactEight.buildImprovementRowElement(improvementsArray[index], 
                                                                 index, 
                                                                 labelsObj, 
                                                                 handlersObj);
      rowElements.push(rowElement);
      index++;
    }
    let bodyElement = React.createElement('tbody', null, ...rowElements);
    let tableStyle = {
      'borderCollapse': 'collapse',
      'border': '1px solid #999999',
      'marginTop': '16px'
    };
    let tableElement = React.createElement('table', 
                                           { 'style': tableStyle }, 
                                           headElement, 
                                           bodyElement);
    return tableElement;
  }
  /* Build one table row for one improvement. The row has three 
     radio buttons ('Yes', 'Not', and 'Delete') and the 'What' and 
     'Why' values. The hash value is never displayed. The row element
     is returned to the caller. */
  static buildImprovementRowElement(improvementObj, index, labelsObj, handlersObj) {
    let cellStyle = {
      'border': '1px solid #cccccc',
      'padding': '4px 8px',
      'textAlign': 'center'
    };
    let textCellStyle = Object.assign({}, cellStyle, {
      'textAlign': 'left',
      'cursor': 'pointer'
    });
    let wantedValue = improvementObj['Wanted'];
    let groupName = 'wanted' + index + '-' + improvementObj['Created'];
    /* The 'Delete' radio button is never checked. Clicking on it 
       deletes the improvement immediately. */
    let yesElement = HDLmReactEight.buildRadioElement(groupName, 
                                                      wantedValue == true, 
                                                      function() { handlersObj['wantedYes'](index, improvementObj); },
                                                      labelsObj['yes']);
    let notElement = HDLmReactEight.buildRadioElement(groupName, 
                                                      wantedValue == false, 
                                                      function() { handlersObj['wantedNot'](index, improvementObj); },
                                                      labelsObj['not']);
    let deleteRadioElement = HDLmReactEight.buildRadioElement(groupName, 
                                                              false, 
                                                              function() { handlersObj['delete'](index, improvementObj); },
                                                              labelsObj['delete']);
    let whatElement = React.createElement('div', 
                                          null, 
                                          'What: ' + improvementObj['What']);
    let whyElement = React.createElement('div', 
                                         null, 
                                         'Why: ' + improvementObj['Why']);
    let yesCellElement = React.createElement('td', { 'style': cellStyle }, yesElement);
    let notCellElement = React.createElement('td', { 'style': cellStyle }, notElement);
    let deleteCellElement = React.createElement('td', { 'style': cellStyle }, deleteRadioElement);
    let textCellElement = React.createElement('td', 
                                              {
                                                'style': textCellStyle,
                                                'onClick': function() { handlersObj['click'](index, improvementObj); }
                                              }, 
                                              whatElement, 
                                              whyElement);
    let rowProps = {
      'key': index + ':' + improvementObj['Hash'] + ':' + improvementObj['Created'],
      'tabIndex': 0,
      'onKeyDown': function(event) { handlersObj['keyDown'](event, index, improvementObj); }
    };
    let rowElement = React.createElement('tr', 
                                         rowProps, 
                                         yesCellElement, 
                                         notCellElement, 
                                         deleteCellElement, 
                                         textCellElement);
    return rowElement;
  }
  /* Build a React single-line input element with a label on top 
     of it. The label is immediately above the input element. No
     space is placed between the label and the input element. 
     The element is returned to the caller. */
  static buildInputWLabel(idValue, 
                          labelText, 
                          onChangeFunction, 
                          onKeyDownFunction, 
                          titleText, 
                          focusValue) {
    let labelStyle = {
      'display': 'block',
      'margin': '0px',
      'padding': '0px'
    };
    let labelProps = {
      'htmlFor': idValue,
      'style': labelStyle,
      'title': titleText
    };
    let labelElement = React.createElement('label', labelProps, labelText);
    let inputStyle = {
      'display': 'block',
      'margin': '0px',
      'width': '480px',
      'maxWidth': '100%'
    };
    let inputProps = {
      'type': 'text',
      'id': idValue,
      'autoFocus': focusValue,
      'defaultValue': '',
      'onChange': onChangeFunction,
      'onKeyDown': onKeyDownFunction,
      'style': inputStyle,
      'title': titleText
    };
    let inputElement = React.createElement('input', inputProps);
    let divElement = HDLmReactEight.putElementsInDiv(null, [labelElement, inputElement]);
    return divElement;
  }
  /* Build a React progress bar with some text on top of it. The 
     fraction (between 0.0 and 1.0) is passed by the caller. The 
     count text is shown below the progress bar. A null count text 
     means that no text is shown below the progress bar. The element 
     is returned to the caller. */
  static buildProgressElement(labelText, fractionValue, countText, titleText) {
    let labelProps = {
      'htmlFor': 'improvementsProgress',
      'title': titleText
    };
    let labelElement = React.createElement('label', labelProps, labelText);
    let progressStyle = {
      'display': 'block',
      'width': '480px',
      'maxWidth': '100%'
    };
    let progressProps = {
      'id': 'improvementsProgress',
      'max': 1,
      'value': Math.min(1, Math.max(0, fractionValue)),
      'style': progressStyle,
      'title': titleText
    };
    let progressElement = React.createElement('progress', progressProps);
    let countElement = null;
    if (countText != null)
      countElement = React.createElement('div', null, countText);
    let divStyle = { 'marginTop': '16px' };
    let divElement = HDLmReactEight.putElementsInDiv({ 'style': divStyle },
                                                     [labelElement, progressElement, countElement]);
    return divElement;
  }
  /* Build a React radio button element and return it to the caller.
     The radio button is controlled by the checked value. */
  static buildRadioElement(groupName, checkedValue, onChangeFunction, ariaLabel) {
    let radioProps = {
      'type': 'radio',
      'name': groupName,
      'checked': checkedValue,
      'onChange': onChangeFunction,
      'aria-label': ariaLabel
    };
    let radioElement = React.createElement('input', radioProps);
    return radioElement;
  }
  /* Build a standard React spinner element. The spinner is built
     from a div that is styled as a spinning circle. The spinner 
     is left-aligned. The element is returned to the caller. */
  static buildSpinnerElement() {
    let cssLines = [
      '@keyframes HDLmSpin {',
      '  0% { transform: rotate(0deg); }',
      '  100% { transform: rotate(360deg); }',
      '}',
      '.HDLmSpinner {',
      '  border: 6px solid #f3f3f3;',
      '  border-top: 6px solid #007bff;',
      '  border-radius: 50%;',
      '  width: 36px;',
      '  height: 36px;',
      '  animation: HDLmSpin 1s linear infinite;',
      '}'
    ];
    let styleElement = React.createElement('style', null, cssLines.join('\n'));
    let spinnerProps = {
      'className': 'HDLmSpinner',
      'role': 'status',
      'aria-label': 'Working'
    };
    let spinnerElement = React.createElement('div', spinnerProps);
    let wrapperStyle = {
      'marginTop': '16px',
      'textAlign': 'left'
    };
    let wrapperElement = HDLmReactEight.putElementsInDiv({ 'style': wrapperStyle },
                                                         [styleElement, spinnerElement]);
    return wrapperElement;
  }
  /* Build a React text element using values passed by
     the caller and return the React text element to 
     the caller */
  static buildTextElement(tagValue, propsValue, textString) {
    let textElement = React.createElement(tagValue, propsValue, textString); 
    return textElement;
  }
  /* Build a React multi-line text area element with a label on top
     of it. The element is spaced down from the element above it. 
     The element is returned to the caller. */
  static buildTextAreaWLabel(idValue, 
                             labelText, 
                             placeHolderText, 
                             onChangeFunction, 
                             numberOfRows, 
                             numberOfCols, 
                             titleText) {
    let labelProps = {
      'htmlFor': idValue,
      'title': titleText
    };
    let labelElement = React.createElement('label', labelProps, labelText);
    let breakElement = HDLmReactEight.buildBreakElement();
    let textAreaProps = {
      'id': idValue,
      'rows': numberOfRows,
      'cols': numberOfCols,
      'defaultValue': '',
      'placeholder': placeHolderText,
      'onChange': onChangeFunction,
      'title': titleText
    };
    let textAreaElement = React.createElement('textarea', textAreaProps);
    let divStyle = { 'marginTop': '16px' };
    let divElement = HDLmReactEight.putElementsInDiv({ 'style': divStyle },
                                                     [labelElement, breakElement, textAreaElement]);
    return divElement;
  }
  /* This function gets and returns the React root for the DOM 
     element where the React elements should be rendered. */
  static getRootContainer(idValue) {
    const container = document.getElementById(idValue);
    const root = ReactDOM.createRoot(container);
    return root;
  }
  /* This function puts one or more React elements in a div. 
     The React element (not the DOM element) is returned to 
     the caller. */
  static putElementsInDiv(propsValue, elements) {
    let divElement = React.createElement('div', propsValue, ...elements);   
    return divElement;
  }
  /* This function puts one or more React elements in a fragment. 
     Null elements are allowed. They keep the position of the other
     elements stable from one render to the next. The React element
     is returned to the caller. */
  static putElementsInFragment(elements) {
    let fragmentElement = React.createElement(React.Fragment, null, ...elements);   
    return fragmentElement;
  }
  /* This function does the actual work of rendering the React 
     elements in the location passed by the caller */
  static renderReact(appLocation, appElements) {
    appLocation.render(appElements);  
  }
}
