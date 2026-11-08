/**
 * HDLmReactTen short summary.
 *
 * HDLmReactTen description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The HDLmReactTen class is not used to create any objects.
   However, it does contain all of the React code used by the
   webpage AI improver. No other React code should be used by 
   the webpage AI improver. */
class HDLmReactTen {
  /* Build the overall React application for the webpage AI improver.
     This routine is a React function component and it uses React
     hooks. The properties passed to this routine contain the heading,
     the help text, and the routines that do the actual work. The state
     of the user interface is kept in this routine. */
  static buildApp(appProps) {
    let [urlText, setUrlText] = React.useState('');
    let [createRule, setCreateRule] = React.useState(false);
    let [urlReady, setUrlReady] = React.useState(false);
    let [htmlReady, setHtmlReady] = React.useState(false);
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
      if (urlBusyRef.current || busyRef.current)
        return;
      urlBusyRef.current = true;
      let enteredText = urlTextRef.current;
      try {
        let urlResult = await appProps.onUrlEnter(enteredText);
        /* Ignore the result if the user changed the URL text 
           while the URL was being checked */
        if (urlResult == null || urlTextRef.current != enteredText)
          return;
        urlTextRef.current = urlResult.urlStr;
        setUrlText(urlResult.urlStr);
        setUrlReady(true);
        setHtmlReady(false);
      }
      finally {
        urlBusyRef.current = false;
      }
    };
    /* Handle a click on the improve button. Later clicks are ignored
       until the first click is done. */
    let improveClick = async () => {
      if (busyRef.current)
        return;
      busyRef.current = true;
      setBusy(true);
      try {
        let generated = await appProps.onImprove();
        setHtmlReady(generated);
      }
      finally {
        busyRef.current = false;
        setBusy(false);
      }
    };
    let saveHtmlClick = async () => {
      await appProps.onSaveHtml();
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
                                              { htmlFor: 'urlInputWaiWAV1',
                                                title: helpText['url'],
                                                style: { display: 'block', margin: 0 } },
                                              'Enter URL to improve');
    let urlInputElement = React.createElement('input',
                                              { type: 'text',
                                                id: 'urlInputWaiWAV1',
                                                autoFocus: true,
                                                size: 80,
                                                title: helpText['url'],
                                                value: urlText,
                                                onChange: urlChange,
                                                onKeyDown: urlKeyDown,
                                                style: { display: 'block', margin: 0 } });
    /* Build the checkbox. The checkbox always works, even if
       a URL has not been entered. */
    let createRuleInputElement = React.createElement('input',
                                                     { type: 'checkbox',
                                                       id: 'createRuleInputWaiWAV1',
                                                       checked: createRule,
                                                       onChange: createRuleChange });
    let createRuleElement = React.createElement('label',
                                                { title: helpText['createRule'],
                                                  style: { display: 'block', marginTop: '20px' } },
                                                createRuleInputElement,
                                                ' Create a rule for the updated page');
    /* Build the buttons */
    let buttonsElement = React.createElement('div',
                                             { style: { display: 'flex',
                                                        flexWrap: 'wrap',
                                                        gap: '8px',
                                                        marginTop: '30px' } },
                                             HDLmReactTen.buildButton('improveButtonWaiWAV1',
                                                                      'Improve (generate HTML)',
                                                                      urlReady && !busy,
                                                                      improveClick,
                                                                      helpText['improve']),
                                             HDLmReactTen.buildButton('saveHtmlButtonWaiWAV1',
                                                                      'Save (generated HTML)',
                                                                      htmlReady,
                                                                      saveHtmlClick,
                                                                      helpText['saveHtml']));
    /* Build the spinner (if need be) */
    let spinnerElement = null;
    if (busy)
      spinnerElement = HDLmReactTen.buildSpinner();
    /* Put everything in a fragment */
    return React.createElement(React.Fragment,
                               null,
                               headingElement,
                               React.createElement('div', null, urlLabelElement, urlInputElement),
                               createRuleElement,
                               buttonsElement,
                               spinnerElement);
  }
  /* Build a React button element. The button is grayed out when 
     the button is not enabled. */
  static buildButton(idValue, labelText, enabled, onClickFunction, titleText) {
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
                                 title: titleText,
                                 style: buttonStyle },
                               labelText);
  }
  /* Build a left-aligned spinner that actually spins. The keyframes
     needed for the spinning are built in a style element. */
  static buildSpinner() {
    let keyframesText = '@keyframes HDLmSpinnerWaiWAV1 { ' +
                        'from { transform: rotate(0deg); } ' +
                        'to { transform: rotate(360deg); } }';
    let spinnerStyle = { width: '32px',
                         height: '32px',
                         boxSizing: 'border-box',
                         border: '4px solid #d0d0d0',
                         borderTopColor: '#007bff',
                         borderRadius: '50%',
                         animation: 'HDLmSpinnerWaiWAV1 1s linear infinite' };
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
  /* Render the webpage AI improver application in the React
     root passed by the caller */
  static renderApp(reactRoot, appProps) {
    reactRoot.render(React.createElement(HDLmReactTen.buildApp, appProps));
  }
}
