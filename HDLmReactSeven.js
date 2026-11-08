/**
 * HDLmReactSeven short summary.
 *
 * HDLmReactSeven description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The HDLmReactSeven class is not used to create any objects.
   However, it does contain all of the React code used by the
   website improver. No other React code should be used by the
   website improver. */
class HDLmReactSeven {
  /* Build the overall React application for the website improver.
     This routine is a React function component and it uses React
     hooks. The properties passed to this routine contain the
     heading, the help text, and the routines that do the actual
     work. The state of the user interface is kept in this routine. */
  static buildApp(appProps) {
    let [urlText, setUrlText] = React.useState('');
    let [suggestionText, setSuggestionText] = React.useState('');
    let [createRule, setCreateRule] = React.useState(false);
    let [urlReady, setUrlReady] = React.useState(false);
    let [busy, setBusy] = React.useState(false);
    let busyRef = React.useRef(false);
    let urlBusyRef = React.useRef(false);
    let urlTextRef = React.useRef('');
    let helpText = appProps.helpText;
    /* The URL text changed. The URL must be checked again when
       the user presses the enter key. */
    let urlChange = (event) => {
      urlTextRef.current = event.target.value;
      setUrlText(event.target.value);
      setUrlReady(false);
    };
    /* Check the URL only when the user presses the enter key */
    let urlKeyDown = async (event) => {
      if (event.key != 'Enter')
        return;
      if (urlBusyRef.current)
        return;
      urlBusyRef.current = true;
      let enteredText = urlTextRef.current;
      try {
        let urlStr = await appProps.onUrlEnter(enteredText);
        /* Ignore the result if the user changed the URL text
           while the URL was being checked */
        if (urlStr == null || urlTextRef.current != enteredText)
          return;
        urlTextRef.current = urlStr;
        setUrlText(urlStr);
        setUrlReady(true);
      }
      finally {
        urlBusyRef.current = false;
      }
    };
    /* Handle a click on the improve button. Later clicks are
       ignored until the first click is done. The improve routine
       is invoked directly from the click so that the directory
       picker is still allowed to run. */
    let improveClick = async () => {
      if (busyRef.current)
        return;
      busyRef.current = true;
      setBusy(true);
      try {
        await appProps.onImprove(suggestionText);
      }
      finally {
        busyRef.current = false;
        setBusy(false);
      }
    };
    let createRuleChange = (event) => {
      appProps.onCreateRuleChange(event.target.checked);
      setCreateRule(event.target.checked);
    };
    /* Build the heading */
    let headingElement = React.createElement('h2', null, appProps.heading['pageText']);
    /* Build the URL label and the URL input area. The label is on top
       of the input area and no space is put between them. */
    let urlLabelElement = React.createElement('label',
                                              { htmlFor: 'urlInputWsiWIV1',
                                                style: { display: 'block', margin: 0 } },
                                              helpText['url']);
    let urlInputElement = React.createElement('input',
                                              { type: 'text',
                                                id: 'urlInputWsiWIV1',
                                                autoFocus: true,
                                                size: 80,
                                                value: urlText,
                                                onChange: urlChange,
                                                onKeyDown: urlKeyDown,
                                                style: { display: 'block', margin: 0 } });
    /* Build the suggestion label and the suggestion area */
    let suggestionLabelElement = React.createElement('label',
                                                     { htmlFor: 'suggestionInputWsiWIV1',
                                                       style: { display: 'block', margin: 0 } },
                                                     helpText['suggestion']);
    let suggestionInputElement = React.createElement('textarea',
                                                     { id: 'suggestionInputWsiWIV1',
                                                       rows: 6,
                                                       cols: 80,
                                                       placeholder: helpText['suggestionPlaceholder'],
                                                       value: suggestionText,
                                                       onChange: (event) => setSuggestionText(event.target.value),
                                                       style: { display: 'block', margin: 0 } });
    let suggestionElement = React.createElement('div',
                                                { style: { marginTop: '20px' } },
                                                suggestionLabelElement,
                                                suggestionInputElement);
    /* Build the checkbox. The checkbox always works, even if
       a URL has not been entered. */
    let createRuleInputElement = React.createElement('input',
                                                     { type: 'checkbox',
                                                       id: 'createRuleInputWsiWIV1',
                                                       checked: createRule,
                                                       onChange: createRuleChange });
    let createRuleElement = React.createElement('label',
                                                { style: { display: 'block', marginTop: '10px' } },
                                                createRuleInputElement,
                                                ' ' + helpText['createRule']);
    /* Build the improve button and the directory help text. The button
       is grayed out until a valid URL has been entered and used. */
    let improveElement = React.createElement('div',
                                             { style: { marginTop: '30px' } },
                                             HDLmReactSeven.buildButton('improveButtonWsiWIV1',
                                                                        'Improve',
                                                                        urlReady && !busy,
                                                                        improveClick),
                                             React.createElement('div',
                                                                 { style: { marginTop: '10px' } },
                                                                 helpText['directory']));
    let spinnerElement = null;
    if (busy)
      spinnerElement = HDLmReactSeven.buildSpinner();
    return React.createElement(React.Fragment,
                               null,
                               headingElement,
                               React.createElement('div', null, urlLabelElement, urlInputElement),
                               suggestionElement,
                               createRuleElement,
                               improveElement,
                               spinnerElement);
  }
  /* Build a React button element. The button is grayed out when
     the button is not enabled. */
  static buildButton(idValue, labelText, enabled, onClickFunction) {
    let buttonStyle = { borderRadius: '25px',
                        padding: '10px 20px',
                        backgroundColor: enabled ? '#007bff' : '#b0b0b0',
                        color: 'white',
                        border: 'none',
                        cursor: enabled ? 'pointer' : 'not-allowed' };
    return React.createElement('button',
                               { id: idValue,
                                 disabled: !enabled,
                                 onClick: onClickFunction,
                                 style: buttonStyle },
                               labelText);
  }
  /* Build a left-aligned spinner that actually spins. The keyframes
     needed for the spinning are built in a style element. */
  static buildSpinner() {
    let keyframesText = '@keyframes HDLmSpinnerWsiWIV1 { ' +
                        'from { transform: rotate(0deg); } ' +
                        'to { transform: rotate(360deg); } }';
    let spinnerStyle = { width: '32px',
                         height: '32px',
                         boxSizing: 'border-box',
                         border: '4px solid #d0d0d0',
                         borderTopColor: '#007bff',
                         borderRadius: '50%',
                         animation: 'HDLmSpinnerWsiWIV1 1s linear infinite' };
    return React.createElement('div',
                               { style: { marginTop: '20px', textAlign: 'left' } },
                               React.createElement('style', null, keyframesText),
                               React.createElement('div', { role: 'status', 'aria-label': 'Working', style: spinnerStyle }));
  }
  /* Get the React root for the DOM element where the React
     elements are to be rendered */
  static getRootContainer(idValue) {
    let container = document.getElementById(idValue);
    let root = ReactDOM.createRoot(container);
    return root;
  }
  /* Render the website improver application in the React root
     passed by the caller */
  static renderApp(reactRoot, appProps) {
    reactRoot.render(React.createElement(HDLmReactSeven.buildApp, appProps));
  }
}
