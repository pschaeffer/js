/**
 * HDLmWebpageImpsImprover short summary.
 *
 * HDLmWebpageImpsImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
const useAIVersionWimWIV1 = 'openRouterWimWIV1';
const headingWimWIV1 = {
  'pageText': 'Page Revenue Improver Improvements'
};
const helpTextWimWIV1 = {
  'url': 'Enter URL to improve',
  'suggestion': 'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the page revenue improver improvements',
  'createRule': 'Create rules for the improved pages',
  'directory': 'Enter a directory where improved webpages will be saved',
  'progress': 'Improvements processed',
  'improveButton': 'Convert the original webpage into an improved webpage and a list of improvements, then apply each improvement separately',
  'saveHtmlButton': 'Save the improved webpage',
  'saveImprovementsButton': 'Save the current list of improvements',
  'loadImprovementsButton': 'Load and merge improvements from a file',
  'noImprovements': 'No improvements so far'
};
const openRouterChatTemplatesWimWIV1 = {
  'context': 'You are an expert at improving webpages to increase conversion rates and revenue.\n' +
             'Copy everything from the old HTML to the generated HTML by default unless a change is made.\n' +
             'The copy must include CSS, links, images, and scripts, if they were present in the original HTML.\n' +
             'Return the complete improved HTML and a list of improvements made, each with a What field and a Why field and a Hash field.\n' +
             'If the Desired changes field is empty, devise some improvements on your own while considering the content of the Undesired changes field.\n' +
             'If the Desired changes field is not empty, do not devise further improvements on your own and instead use only the Desired changes field while considering the Undesired changes field.\n' +
             'If the User suggestion is empty, ignore it.\n' +
             'For each improvement, create a hash code using the DJB2 algorithm, starting with 5381, hash the What and Why values together, convert the result to hexadecimal, and include the HDLmClass prefix in the Hash value.\n' +
             'Mark changed HTML by adding a class with the exact hash value that includes the HDLmClass prefix.\n' +
             '\n',
  'webpageServer': 'Please improve the passed HTML to increase conversion rates ' +
                   'and revenue.\n' +
                   'Return the complete improved HTML and a list ' +
                   'of improvements made, each with a What field and a Why field and a Hash field.\n' +
                   '\n' +
                   'HTML:\n' +
                   '{{html}}\n' +
                   'User suggestion: {{suggest}}\n' +
                   'Desired changes: ({{desired}})\n' +
                   'Undesired changes: ({{undesired}})\n'
};
const openRouterResponseFormatTypeJsonObjectWimWIV1 = {
  'type': 'json_object'
};
const openRouterResponseJsonSchemaImproverWimWIV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'webpageImpsImproverSchema',
    'description': 'Schema for improved webpage HTML and list of improvements',
    'strict': true,
    'schema': {
      'type': 'object',
      'properties': {
        'improvedHtml': {
          'type': 'string',
          'description': 'The complete improved HTML document'
        },
        'improvements': {
          'type': 'array',
          'description': 'List of webpage improvements made',
          'items': {
            'type': 'object',
            'properties': {
              'What': {
                'type': 'string',
                'description': 'What specific change was made'
              },
              'Why': {
                'type': 'string',
                'description': 'Why the change increases conversion rates and revenue'
              },
              'Hash': {
                'type': 'string',
                'description': 'DJB2 hex hash of What and Why with HDLmClass prefix'
              }
            },
            'required': [
              'What',
              'Why',
              'Hash'
            ],
            'additionalProperties': false
          }
        }
      },
      'required': [
        'improvedHtml',
        'improvements'
      ],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebpageImpsImprover class provides static methods for improving
   a webpage to increase conversion rates and revenue. The improver runs in
   two phases. Phase one creates an improved webpage and a list of
   improvements. Phase two applies each improvement (one at a time) to the
   original webpage. No instances of this class are ever created. */
class HDLmWebpageImpsImprover {
  /* Add a base tag right after the opening head tag in HTML */
  static addBaseUrl(htmlStr, currentUrl) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    if (typeof(currentUrl) != 'string' || currentUrl == '')
      return htmlStr;
    let escapedUrl = currentUrl.replace(/"/g, '&quot;');
    let baseTag = '<base href="' + escapedUrl + '">';
    let headRegex = /<head(\s[^>]*)?>/i;
    if (headRegex.test(htmlStr))
      return htmlStr.replace(headRegex, function(matchStr) {
        return matchStr + baseTag;
      });
    let htmlRegex = /<html(\s[^>]*)?>/i;
    if (htmlRegex.test(htmlStr))
      return htmlStr.replace(htmlRegex, function(matchStr) {
        return matchStr + '<head>' + baseTag + '</head>';
      });
    return '<head>' + baseTag + '</head>' + htmlStr;
  }
  /* Add a script to the generated HTML that sends a Google Analytics tag
     using HDLmGAWimTag and the GMT date and time separated by underscores */
  static addGoogleAnalyticsTag(htmlStr) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    let gaTag = 'HDLmGAWimTag_' + HDLmWebpageImpsImprover.getGmtStamp();
    let gaScript = '<script>' +
                   '(function() {' +
                   '  var tagValue = "' + gaTag + '";' +
                   '  if (typeof gtag === "function") {' +
                   '    gtag("event", tagValue, { "event_category": "HDLmGAWimTag", "event_label": tagValue });' +
                   '  }' +
                   '  else if (Array.isArray(window.dataLayer)) {' +
                   '    window.dataLayer.push({ "event": tagValue, "event_label": tagValue });' +
                   '  }' +
                   '})();' +
                   '</script>';
    let bodyCloseRegex = /<\/body>/i;
    if (bodyCloseRegex.test(htmlStr))
      return htmlStr.replace(bodyCloseRegex, gaScript + '</body>');
    let headCloseRegex = /<\/head>/i;
    if (headCloseRegex.test(htmlStr))
      return htmlStr.replace(headCloseRegex, gaScript + '</head>');
    return htmlStr + gaScript;
  }
  /* Inject per-improvement flashing stylesheets and the postMessage listener
     right before the closing head tag for the third browser tab. Each
     stylesheet is disabled by the listener code, not by an attribute. */
  static addHighlightCode(htmlStr, outerObj) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    let improvementsList = [];
    if (outerObj != null && Array.isArray(outerObj['Improvements']))
      improvementsList = outerObj['Improvements'];
    let hashCodes = [];
    for (let improvementObj of improvementsList) {
      if (improvementObj == null)
        continue;
      let hashValue = improvementObj['Hash'];
      if (typeof(hashValue) == 'string' && hashValue != '' && hashCodes.indexOf(hashValue) < 0)
        hashCodes.push(hashValue);
    }
    if (hashCodes.length == 0)
      return htmlStr;
    let stylesHtml = '';
    for (let hashCode of hashCodes) {
      let safeClass = hashCode.replace(/[^a-zA-Z0-9_-]/g, '');
      stylesHtml += '<style id="HDLmStyle_' + safeClass + '">\n' +
                    '@keyframes HDLmFlash_' + safeClass + ' {\n' +
                    '  0%, 100% { outline: 4px solid red; background-color: yellow; opacity: 1; }\n' +
                    '  50% { outline: 4px solid orange; background-color: transparent; opacity: 0.4; }\n' +
                    '}\n' +
                    '.' + safeClass + ' {\n' +
                    '  animation: HDLmFlash_' + safeClass + ' 0.8s ease-in-out infinite !important;\n' +
                    '  outline: 4px solid red !important;\n' +
                    '}\n' +
                    '</style>\n';
    }
    let listenerScript = '<script>\n' +
                         '(function() {\n' +
                         '  var hdlmHashes = ' + JSON.stringify(hashCodes) + ';\n' +
                         '  function hdlmDisableAll() {\n' +
                         '    for (var i = 0; i < hdlmHashes.length; i++) {\n' +
                         '      var safeHash = hdlmHashes[i].replace(/[^a-zA-Z0-9_-]/g, "");\n' +
                         '      var styleEl = document.getElementById("HDLmStyle_" + safeHash);\n' +
                         '      if (styleEl != null) {\n' +
                         '        if (styleEl.sheet != null)\n' +
                         '          styleEl.sheet.disabled = true;\n' +
                         '        styleEl.disabled = true;\n' +
                         '      }\n' +
                         '    }\n' +
                         '  }\n' +
                         '  hdlmDisableAll();\n' +
                         '  window.addEventListener("DOMContentLoaded", hdlmDisableAll);\n' +
                         '  window.addEventListener("message", function(event) {\n' +
                         '    if (typeof event.data !== "string")\n' +
                         '      return;\n' +
                         '    var parts = event.data.trim().split(" ");\n' +
                         '    if (parts.length < 2)\n' +
                         '      return;\n' +
                         '    var hashCode = parts[0].replace(/[^a-zA-Z0-9_-]/g, "");\n' +
                         '    var mode = parts[1];\n' +
                         '    var styleEl = document.getElementById("HDLmStyle_" + hashCode);\n' +
                         '    if (styleEl == null)\n' +
                         '      return;\n' +
                         '    if (mode === "hilite") {\n' +
                         '      if (styleEl.sheet != null)\n' +
                         '        styleEl.sheet.disabled = false;\n' +
                         '      styleEl.disabled = false;\n' +
                         '    }\n' +
                         '    else if (mode === "normal") {\n' +
                         '      if (styleEl.sheet != null)\n' +
                         '        styleEl.sheet.disabled = true;\n' +
                         '      styleEl.disabled = true;\n' +
                         '    }\n' +
                         '  });\n' +
                         '})();\n' +
                         '</script>\n';
    let injectionText = stylesHtml + listenerScript;
    let headCloseRegex = /<\/head>/i;
    if (headCloseRegex.test(htmlStr))
      return htmlStr.replace(headCloseRegex, injectionText + '</head>');
    return injectionText + htmlStr;
  }
  /* Add a beforeunload event listener to the window */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebpageImpsImprover.beforeUnloadDone(event);
    });
  }
  /* Handle the beforeunload event */
  static beforeUnloadDone(event) {
    if (HDLmWebpageImpsImprover.beforeUnloadResolveFunction != null)
      HDLmWebpageImpsImprover.beforeUnloadResolveFunction('The browser was closed');
  }
  /* Build the complete React UI element using HDLmReactEight */
  static buildUiElement() {
    let headingElement = HDLmReactEight.buildHeadingElement('h2', headingWimWIV1['pageText']);
    let urlLabelElement = HDLmReactEight.buildLabelElement('hdlmUrlInputWimWIV1',
                                                           helpTextWimWIV1['url'],
                                                           helpTextWimWIV1['url']);
    let urlInputElement = HDLmReactEight.buildInputElement('hdlmUrlInputWimWIV1',
                                                           HDLmWebpageImpsImprover.enteredUrlText,
                                                           HDLmWebpageImpsImprover.handleUrlChange,
                                                           HDLmWebpageImpsImprover.handleUrlKeyDown,
                                                           helpTextWimWIV1['url'],
                                                           true);
    let urlDivElement = HDLmReactEight.putElementsInDiv(0, [urlLabelElement, urlInputElement]);
    let suggestionLabelElement = HDLmReactEight.buildLabelElement('hdlmSuggestionTextAreaWimWIV1',
                                                                  helpTextWimWIV1['suggestion'],
                                                                  helpTextWimWIV1['suggestion']);
    let suggestionTextAreaElement = HDLmReactEight.buildTextAreaElement('hdlmSuggestionTextAreaWimWIV1',
                                                                        HDLmWebpageImpsImprover.suggestionText,
                                                                        helpTextWimWIV1['suggestionPlaceholder'],
                                                                        HDLmWebpageImpsImprover.handleSuggestionChange,
                                                                        6,
                                                                        80,
                                                                        helpTextWimWIV1['suggestion']);
    let suggestionDivElement = HDLmReactEight.putElementsInDiv(20, [suggestionLabelElement, suggestionTextAreaElement]);
    let checkboxElement = HDLmReactEight.buildCheckboxElement('hdlmCreateRuleCheckboxWimWIV1',
                                                              helpTextWimWIV1['createRule'],
                                                              HDLmWebpageImpsImprover.handleCreateRuleChange,
                                                              helpTextWimWIV1['createRule']);
    let checkboxDivElement = HDLmReactEight.putElementsInDiv(15, [checkboxElement]);
    let progressElements = [HDLmReactEight.buildProgressElement('hdlmProgressWimWIV1',
                                                                helpTextWimWIV1['progress'],
                                                                HDLmWebpageImpsImprover.getProgressFraction())];
    let processingTotal = HDLmWebpageImpsImprover.getProcessingTotal();
    if (HDLmWebpageImpsImprover.urlValid &&
        HDLmWebpageImpsImprover.originalHtml != null &&
        processingTotal > 0)
      progressElements.push(HDLmReactEight.buildTextElement('div',
                                                            { 'style': { 'marginTop': '4px' } },
                                                            HDLmWebpageImpsImprover.phaseTwoDone + ' of ' + processingTotal + ' processed'));
    if (HDLmWebpageImpsImprover.phaseTwoActive)
      progressElements.push(HDLmReactEight.buildTextElement('div',
                                                            { 'style': { 'marginTop': '4px' } },
                                                            'Processing improvement ' + HDLmWebpageImpsImprover.phaseTwoCurrent + ' of ' + processingTotal));
    let progressDivElement = HDLmReactEight.putElementsInDiv(15, progressElements);
    let improveDisabled = !HDLmWebpageImpsImprover.urlValid ||
                          HDLmWebpageImpsImprover.originalHtml == null;
    let saveHtmlDisabled = HDLmWebpageImpsImprover.improvedHtml == null;
    let improveButtonElement = HDLmReactEight.buildButtonElement('hdlmImproveButtonWimWIV1',
                                                                 'Improve (generate HTML)',
                                                                 HDLmWebpageImpsImprover.handleImproveClick,
                                                                 improveDisabled,
                                                                 helpTextWimWIV1['improveButton']);
    let saveHtmlButtonElement = HDLmReactEight.buildButtonElement('hdlmSaveHtmlButtonWimWIV1',
                                                                  'Save (generated HTML)',
                                                                  HDLmWebpageImpsImprover.handleSaveHtmlClick,
                                                                  saveHtmlDisabled,
                                                                  helpTextWimWIV1['saveHtmlButton']);
    let saveImprovementsButtonElement = HDLmReactEight.buildButtonElement('hdlmSaveImprovementsButtonWimWIV1',
                                                                          'Save (improvements)',
                                                                          HDLmWebpageImpsImprover.handleSaveImprovementsClick,
                                                                          false,
                                                                          helpTextWimWIV1['saveImprovementsButton']);
    let loadImprovementsButtonElement = HDLmReactEight.buildButtonElement('hdlmLoadImprovementsButtonWimWIV1',
                                                                          'Load (improvements)',
                                                                          HDLmWebpageImpsImprover.handleLoadImprovementsClick,
                                                                          false,
                                                                          helpTextWimWIV1['loadImprovementsButton']);
    let directoryHelpElement = HDLmReactEight.buildTextElement('div',
                                                               { 'style': { 'marginTop': '8px' } },
                                                               helpTextWimWIV1['directory']);
    let buttonsDivElement = HDLmReactEight.putElementsInDiv(25, [improveButtonElement,
                                                                 saveHtmlButtonElement,
                                                                 saveImprovementsButtonElement,
                                                                 loadImprovementsButtonElement,
                                                                 directoryHelpElement]);
    let spinnerDivElement = null;
    if (HDLmWebpageImpsImprover.isImproving) {
      let spinnerElement = HDLmReactEight.buildSpinnerElement('hdlmSpinnerWimWIV1');
      spinnerDivElement = HDLmReactEight.putElementsInDiv(20, [spinnerElement]);
    }
    let improvementsContentElement;
    let improvementsCount = HDLmImprovements.countImprovements(HDLmWebpageImpsImprover.improvementsObj);
    if (improvementsCount == null || improvementsCount == 0) {
      improvementsContentElement = HDLmReactEight.buildTextElement('div', null, helpTextWimWIV1['noImprovements']);
    }
    else {
      let handlersObj = {
        'onClick': HDLmWebpageImpsImprover.handleImprovementClick,
        'onDelete': HDLmWebpageImpsImprover.handleImprovementDelete,
        'onKeyDown': HDLmWebpageImpsImprover.handleImprovementKeyDown,
        'onWanted': HDLmWebpageImpsImprover.handleImprovementWanted
      };
      improvementsContentElement = HDLmReactEight.buildImprovementsElement(HDLmWebpageImpsImprover.improvementsObj['Improvements'],
                                                                           handlersObj);
    }
    let improvementsDivElement = HDLmReactEight.putElementsInDiv(25, [improvementsContentElement]);
    return HDLmReactEight.putElementsInFragment([headingElement,
                                                 urlDivElement,
                                                 suggestionDivElement,
                                                 checkboxDivElement,
                                                 progressDivElement,
                                                 buttonsDivElement,
                                                 spinnerDivElement,
                                                 improvementsDivElement]);
  }
  /* Check if the server is reachable by sending a HDLmGetSS message over
     HTTPS GET using HDLmAJAX. Returns true if up and false if down. */
  static async checkServerStatus() {
    let requestAJAXAsyncTrue = true;
    let requestType = 'URL';
    let serverName = HDLmConfigInfo.getServerName();
    let serverGetSSStr = HDLmDefines.getString('HDLMGETSSVALUE');
    let urlStr = 'https://' + serverName + '/' + serverGetSSStr;
    let userid = '';
    let password = '';
    let httpType = 'get';
    let extraInfo = '';
    try {
      await HDLmAJAX.runAJAX(requestType,
                             requestAJAXAsyncTrue,
                             urlStr,
                             userid,
                             password,
                             httpType,
                             extraInfo);
      return true;
    }
    catch (errorObj) {
      console.error(errorObj);
      return false;
    }
  }
  /* Display an error message to the user */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Build semicolon-separated desired and undesired What strings */
  static getDesiredAndUndesired(outerObj) {
    let desiredList = [];
    let undesiredList = [];
    if (outerObj != null && Array.isArray(outerObj['Improvements'])) {
      for (let improvementObj of outerObj['Improvements']) {
        if (improvementObj == null)
          continue;
        let whatText = improvementObj['What'];
        if (typeof(whatText) != 'string' || whatText == '')
          continue;
        if (improvementObj['Wanted'] === true)
          desiredList.push(whatText);
        else if (improvementObj['Wanted'] === false)
          undesiredList.push(whatText);
      }
    }
    return [desiredList.join(';'), undesiredList.join(';')];
  }
  /* Return the current GMT date and time as YYYYMMDD_HHMMSS */
  static getGmtStamp() {
    let now = new Date();
    let gmtDate = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let gmtTime = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    return gmtDate + '_' + gmtTime;
  }
  /* Normalize a URL into a modified website URL string for storage keys */
  static getModifiedWebsiteUrl(urlStr) {
    if (urlStr == null || typeof(urlStr) != 'string')
      return '';
    let modifiedUrl = urlStr.trim();
    let protocolIndex = modifiedUrl.indexOf('://');
    if (protocolIndex >= 0)
      modifiedUrl = modifiedUrl.substring(protocolIndex + 3);
    else if (modifiedUrl.toLowerCase().startsWith('http:'))
      modifiedUrl = modifiedUrl.substring(5);
    else if (modifiedUrl.toLowerCase().startsWith('https:'))
      modifiedUrl = modifiedUrl.substring(6);
    let hashIndex = modifiedUrl.indexOf('#');
    if (hashIndex >= 0)
      modifiedUrl = modifiedUrl.substring(0, hashIndex);
    let queryIndex = modifiedUrl.indexOf('?');
    if (queryIndex >= 0)
      modifiedUrl = modifiedUrl.substring(0, queryIndex);
    let slashIndex = modifiedUrl.indexOf('/');
    if (slashIndex >= 0) {
      let hostPart = modifiedUrl.substring(0, slashIndex);
      let pathPart = modifiedUrl.substring(slashIndex);
      if (pathPart == '/')
        modifiedUrl = hostPart;
    }
    return modifiedUrl;
  }
  /* Return the total number of improvements that are (or will be) processed
     in phase two. Once phase two has started the total is fixed. Before that
     the total is the number of wanted improvements currently in the list. */
  static getProcessingTotal() {
    if (HDLmWebpageImpsImprover.phaseTwoStarted)
      return HDLmWebpageImpsImprover.phaseTwoTotal;
    let outerObj = HDLmWebpageImpsImprover.improvementsObj;
    if (outerObj == null || !Array.isArray(outerObj['Improvements']))
      return 0;
    return outerObj['Improvements'].filter((improvementObj) => improvementObj != null && improvementObj['Wanted'] !== false).length;
  }
  /* Return the fraction (zero to one) of the improvements that have been
     processed. This includes a guess at how much of the current improvement
     is done based on how long the prior improvements took. */
  static getProgressFraction() {
    let totalCount = HDLmWebpageImpsImprover.getProcessingTotal();
    if (totalCount <= 0)
      return 0;
    let currentGuess = 0;
    let durations = HDLmWebpageImpsImprover.phaseTwoDurations;
    if (HDLmWebpageImpsImprover.phaseTwoActive && durations.length > 0) {
      let averageMillis = durations.reduce((sumValue, durationValue) => sumValue + durationValue, 0) / durations.length;
      if (averageMillis > 0)
        currentGuess = Math.min(1.0, (Date.now() - HDLmWebpageImpsImprover.phaseTwoStartMillis) / averageMillis);
    }
    return Math.min(1.0, (HDLmWebpageImpsImprover.phaseTwoDone + currentGuess) / totalCount);
  }
  /* Track changes to the create-rule checkbox */
  static handleCreateRuleChange(event) {
    HDLmWebpageImpsImprover.createRuleChecked = event.target.checked;
  }
  /* Handle clicks on the Improve (generate HTML) button. Phase one creates
     the improved webpage and the list of improvements. Phase two applies each
     improvement to the original webpage. Later clicks are ignored until
     the first click is done. */
  static async handleImproveClick() {
    if (HDLmWebpageImpsImprover.isImproving)
      return;
    if (!HDLmWebpageImpsImprover.urlValid || HDLmWebpageImpsImprover.originalHtml == null)
      return;
    HDLmWebpageImpsImprover.isImproving = true;
    try {
      /* The directory picker must be the first thing that runs so that
         the click is still allowed to open it */
      let directoryHandle = await HDLmWebpageImpsImprover.pickDirectory();
      if (directoryHandle == null)
        return;
      HDLmWebpageImpsImprover.directoryHandle = directoryHandle;
      HDLmWebpageImpsImprover.resetProgress();
      HDLmWebpageImpsImprover.renderUi();
      let isoDate = HDLmUtility.getIsoDate();
      let isoTime = HDLmUtility.getIsoTime();
      let origFileName = 'original_webpage_' + isoDate + '_' + isoTime + '.html';
      let origError = await HDLmWebpageImpsImprover.saveFileToDirectory(directoryHandle,
                                                                       origFileName,
                                                                       HDLmWebpageImpsImprover.originalHtml);
      if (origError != null) {
        HDLmWebpageImpsImprover.displayErrorMessage(origError);
        return;
      }
      let originalWithBase = HDLmWebpageImpsImprover.addBaseUrl(HDLmWebpageImpsImprover.originalHtml,
                                                                HDLmWebpageImpsImprover.originalUrl);
      let origBaseFileName = 'original_webpage_withbase_' + isoDate + '_' + isoTime + '.html';
      let origBaseError = await HDLmWebpageImpsImprover.saveFileToDirectory(directoryHandle,
                                                                           origBaseFileName,
                                                                           originalWithBase);
      if (origBaseError != null) {
        HDLmWebpageImpsImprover.displayErrorMessage(origBaseError);
        return;
      }
      let phaseOneDone = await HDLmWebpageImpsImprover.runPhaseOne(directoryHandle, isoDate, isoTime);
      if (!phaseOneDone)
        return;
      await HDLmWebpageImpsImprover.runPhaseTwo(directoryHandle);
    }
    finally {
      HDLmWebpageImpsImprover.isImproving = false;
      HDLmWebpageImpsImprover.renderUi();
    }
  }
  /* Send hilite and delayed normal messages to the third tab when an
     improvement is clicked */
  static handleImprovementClick(improvementObj) {
    if (improvementObj == null)
      return;
    let hashCode = improvementObj['Hash'];
    if (typeof(hashCode) != 'string' || hashCode == '')
      return;
    let improvedTab = HDLmWebpageImpsImprover.improvedTabWindow;
    if (improvedTab == null || improvedTab.closed)
      return;
    improvedTab.postMessage(hashCode + ' hilite', '*');
    if (HDLmWebpageImpsImprover.highlightTimers[hashCode] != null)
      clearTimeout(HDLmWebpageImpsImprover.highlightTimers[hashCode]);
    HDLmWebpageImpsImprover.highlightTimers[hashCode] = setTimeout(() => {
      HDLmWebpageImpsImprover.highlightTimers[hashCode] = null;
      if (HDLmWebpageImpsImprover.improvedTabWindow != null &&
          !HDLmWebpageImpsImprover.improvedTabWindow.closed) {
        HDLmWebpageImpsImprover.improvedTabWindow.postMessage(hashCode + ' normal', '*');
      }
    }, 30000);
  }
  /* Delete a single improvement by zero-based index */
  static handleImprovementDelete(rowIndex) {
    let outerObj = HDLmWebpageImpsImprover.improvementsObj;
    if (outerObj == null || !Array.isArray(outerObj['Improvements']))
      return;
    if (rowIndex < 0 || rowIndex >= outerObj['Improvements'].length)
      return;
    outerObj = HDLmImprovements.deleteImprovement(outerObj, rowIndex);
    HDLmWebpageImpsImprover.improvementsObj = outerObj;
    let storageSuffix = HDLmWebpageImpsImprover.getModifiedWebsiteUrl(HDLmWebpageImpsImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(outerObj, storageSuffix);
    HDLmWebpageImpsImprover.renderUi();
  }
  /* Delete an improvement when the Delete key is pressed on its row */
  static handleImprovementKeyDown(event, rowIndex) {
    if (event.key != 'Delete')
      return;
    event.preventDefault();
    event.stopPropagation();
    HDLmWebpageImpsImprover.handleImprovementDelete(rowIndex);
  }
  /* Update the Wanted boolean of an improvement and persist to storage */
  static handleImprovementWanted(rowIndex, wantedBool) {
    let outerObj = HDLmWebpageImpsImprover.improvementsObj;
    if (outerObj == null || !Array.isArray(outerObj['Improvements']))
      return;
    if (rowIndex < 0 || rowIndex >= outerObj['Improvements'].length)
      return;
    let nowIso = new Date().toISOString();
    let improvementObj = outerObj['Improvements'][rowIndex];
    improvementObj['Wanted'] = wantedBool;
    improvementObj['Last Modified'] = nowIso;
    outerObj['Last Modified'] = nowIso;
    let storageSuffix = HDLmWebpageImpsImprover.getModifiedWebsiteUrl(HDLmWebpageImpsImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(outerObj, storageSuffix);
    HDLmWebpageImpsImprover.renderUi();
  }
  /* Load improvements from a file and merge using possiblyAddImprovement */
  static async handleLoadImprovementsClick() {
    let loadedObj = await HDLmImprovements.loadImprovements();
    if (loadedObj == null)
      return;
    if (!Array.isArray(loadedObj['Improvements'])) {
      HDLmWebpageImpsImprover.displayErrorMessage('The selected file does not contain valid improvements');
      return;
    }
    let currentObj = HDLmWebpageImpsImprover.improvementsObj;
    for (let loadedImp of loadedObj['Improvements']) {
      if (loadedImp == null)
        continue;
      let whyText = (typeof(loadedImp['Why']) == 'string') ? loadedImp['Why'] : '';
      let whatText = (typeof(loadedImp['What']) == 'string') ? loadedImp['What'] : '';
      let hashText = (typeof(loadedImp['Hash']) == 'string') ? loadedImp['Hash'] : '';
      currentObj = HDLmImprovements.possiblyAddImprovement(currentObj,
                                                           whyText,
                                                           whatText,
                                                           hashText);
    }
    HDLmWebpageImpsImprover.improvementsObj = currentObj;
    let storageSuffix = HDLmWebpageImpsImprover.getModifiedWebsiteUrl(HDLmWebpageImpsImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(currentObj, storageSuffix);
    HDLmWebpageImpsImprover.renderUi();
  }
  /* Save the phase one improved HTML using HDLmHtml.saveHtml. The directory
     picked when the Improve button was clicked is used, if there is one. */
  static async handleSaveHtmlClick() {
    if (HDLmWebpageImpsImprover.improvedHtml == null)
      return;
    let saveError = await HDLmHtml.saveHtml('improved_webpage',
                                            HDLmWebpageImpsImprover.improvedHtml,
                                            HDLmWebpageImpsImprover.directoryHandle);
    if (saveError != null)
      HDLmWebpageImpsImprover.displayErrorMessage(saveError);
  }
  /* Save the current improvements list using HDLmImprovements */
  static async handleSaveImprovementsClick() {
    let outerObj = HDLmWebpageImpsImprover.improvementsObj;
    if (outerObj == null || HDLmImprovements.countImprovements(outerObj) == 0) {
      HDLmWebpageImpsImprover.displayErrorMessage('No improvements to save');
      return;
    }
    let saveError = await HDLmImprovements.saveImprovements(outerObj);
    if (saveError != null)
      HDLmWebpageImpsImprover.displayErrorMessage(saveError);
  }
  /* Track changes to the suggestion textarea */
  static handleSuggestionChange(event) {
    HDLmWebpageImpsImprover.suggestionText = event.target.value;
  }
  /* Track changes to the URL input box and invalidate prior URL fetch */
  static handleUrlChange(event) {
    HDLmWebpageImpsImprover.enteredUrlText = event.target.value;
    if (HDLmWebpageImpsImprover.urlValid || HDLmWebpageImpsImprover.originalHtml != null) {
      HDLmWebpageImpsImprover.urlValid = false;
      HDLmWebpageImpsImprover.originalHtml = null;
      HDLmWebpageImpsImprover.improvedHtml = null;
      if (!HDLmWebpageImpsImprover.isImproving)
        HDLmWebpageImpsImprover.resetProgress();
      HDLmWebpageImpsImprover.renderUi();
    }
  }
  /* Validate and fetch the entered URL when the Enter key is pressed */
  static async handleUrlKeyDown(event) {
    if (event.key != 'Enter')
      return;
    if (HDLmWebpageImpsImprover.isFetchingUrl || HDLmWebpageImpsImprover.isImproving)
      return;
    HDLmWebpageImpsImprover.isFetchingUrl = true;
    try {
      let enteredText = event.target.value;
      let normalizedUrl;
      let validationError;
      [normalizedUrl, validationError] = HDLmWebpageImpsImprover.validateAndNormalizeUrl(enteredText);
      if (validationError != null) {
        HDLmWebpageImpsImprover.urlValid = false;
        HDLmWebpageImpsImprover.originalHtml = null;
        HDLmWebpageImpsImprover.improvedHtml = null;
        HDLmWebpageImpsImprover.displayErrorMessage(validationError);
        HDLmWebpageImpsImprover.renderUi();
        return;
      }
      HDLmWebpageImpsImprover.enteredUrlText = normalizedUrl;
      event.target.value = normalizedUrl;
      let fetchedHtml = null;
      try {
        let fetchResponse = await fetch(normalizedUrl, { 'method': 'GET' });
        if (!fetchResponse.ok) {
          throw new Error('HTTP status ' + fetchResponse.status);
        }
        fetchedHtml = await fetchResponse.text();
      }
      catch (errorObj) {
        console.error(errorObj);
        HDLmWebpageImpsImprover.urlValid = false;
        HDLmWebpageImpsImprover.originalHtml = null;
        HDLmWebpageImpsImprover.improvedHtml = null;
        HDLmWebpageImpsImprover.displayErrorMessage('Failed to fetch URL (' + normalizedUrl + '): ' + errorObj.message);
        HDLmWebpageImpsImprover.renderUi();
        return;
      }
      if (fetchedHtml == null || fetchedHtml.trim() == '') {
        HDLmWebpageImpsImprover.urlValid = false;
        HDLmWebpageImpsImprover.originalHtml = null;
        HDLmWebpageImpsImprover.improvedHtml = null;
        HDLmWebpageImpsImprover.displayErrorMessage('The fetched webpage is empty');
        HDLmWebpageImpsImprover.renderUi();
        return;
      }
      HDLmWebpageImpsImprover.originalUrl = normalizedUrl;
      HDLmWebpageImpsImprover.originalHtml = fetchedHtml;
      HDLmWebpageImpsImprover.urlValid = true;
      HDLmWebpageImpsImprover.improvedHtml = null;
      HDLmWebpageImpsImprover.improvedTabWindow = null;
      HDLmWebpageImpsImprover.resetProgress();
      let storageSuffix = HDLmWebpageImpsImprover.getModifiedWebsiteUrl(normalizedUrl);
      HDLmWebpageImpsImprover.improvementsObj = HDLmImprovements.getImprovements(storageSuffix);
      /* The second tab shows what the original URL produces. It is
         created as soon as the original URL has been fetched. */
      let originalTab = HDLmWebpageImpsImprover.originalTabWindow;
      if (originalTab != null && !originalTab.closed)
        originalTab.location.href = normalizedUrl;
      else
        HDLmWebpageImpsImprover.originalTabWindow = window.open(normalizedUrl, '_blank');
      if (HDLmWebpageImpsImprover.originalTabWindow == null)
        HDLmWebpageImpsImprover.displayErrorMessage('The browser blocked the tab for the original webpage. Please allow pop-ups for this site and press Enter again.');
      window.focus();
      HDLmWebpageImpsImprover.renderUi();
    }
    finally {
      HDLmWebpageImpsImprover.isFetchingUrl = false;
    }
  }
  /* Entry point for the webpage revenue improver improvements program */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebpageImpsImprover.shouldProgramRun(windowLocationPathName))
      return;
    window.focus();
    let stage = HDLmWebpageImpsImproverStageTypes.getConfigs;
    HDLmWebpageImpsImprover.nextStage(stage, null);
  }
  /* Execute stages of the webpage improvements improver lifecycle */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    while (nextStageLoop) {
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebpageImpsImprover.nextStage while loop ${stage}`);
      switch (stage) {
        case HDLmWebpageImpsImproverStageTypes.getConfigs: {
          let configsObj = await HDLmConfig.getConfigs();
          HDLmConfig.addConfigs(configsObj);
          let localMode;
          let windowLocationHostName = window.location.hostname;
          if (windowLocationHostName != null &&
              windowLocationHostName != undefined &&
              windowLocationHostName.indexOf('t') > 0)
            localMode = false;
          else
            localMode = true;
          HDLmUtility.setProdMode(localMode);
          stage = HDLmWebpageImpsImproverStageTypes.setTitle;
          break;
        }
        case HDLmWebpageImpsImproverStageTypes.setTitle: {
          /* The overall page title is intentionally not set */
          stage = HDLmWebpageImpsImproverStageTypes.checkServerStatus;
          break;
        }
        case HDLmWebpageImpsImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebpageImpsImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebpageImpsImprover.displayErrorMessage(errorText);
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebpageImpsImproverStageTypes.showWebpageUi;
          break;
        }
        case HDLmWebpageImpsImproverStageTypes.showWebpageUi: {
          HDLmWebpageImpsImprover.reactRoot = HDLmReactEight.getRootContainer('leftAndRightPage');
          HDLmWebpageImpsImprover.renderUi();
          window.focus();
          stage = HDLmWebpageImpsImproverStageTypes.beforeUnload;
          break;
        }
        case HDLmWebpageImpsImproverStageTypes.beforeUnload: {
          HDLmWebpageImpsImprover.beforeUnloadAdd();
          let beforeUnloadResolveFunction;
          let beforeUnloadPromise = new Promise(function(resolve, reject) {
            beforeUnloadResolveFunction = resolve;
          });
          HDLmWebpageImpsImprover.beforeUnloadResolveFunction = beforeUnloadResolveFunction;
          beforeUnloadPromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            let errorText = 'Before unload (the promise) was rejected';
            HDLmUtility.setErrorText(errorText);
          });
          stage = HDLmWebpageImpsImproverStageTypes.visibilityChange;
          break;
        }
        case HDLmWebpageImpsImproverStageTypes.visibilityChange: {
          HDLmWebpageImpsImprover.visibilityChangeAdd();
          let visibilityChangeResolveFunction;
          let visibilityChangePromise = new Promise(function(resolve, reject) {
            visibilityChangeResolveFunction = resolve;
          });
          HDLmWebpageImpsImprover.visibilityChangeResolveFunction = visibilityChangeResolveFunction;
          visibilityChangePromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            let errorText = 'Visibility change (the promise) was rejected';
            HDLmUtility.setErrorText(errorText);
          });
          nextStageLoop = false;
          break;
        }
        default: {
          nextStageLoop = false;
          break;
        }
      }
    }
  }
  /* Prompt the user for the directory used to save files. A null value is
     returned if the user does not pick a directory or if the browser does
     not support directory selection. */
  static async pickDirectory() {
    if (typeof(window.showDirectoryPicker) != 'function') {
      HDLmWebpageImpsImprover.displayErrorMessage('Folder selection is not supported in this browser');
      return null;
    }
    try {
      return await window.showDirectoryPicker({ 'mode': 'readwrite', 'startIn': 'documents' });
    }
    catch (errorObj) {
      if (errorObj.name != 'AbortError') {
        console.error(errorObj);
        HDLmWebpageImpsImprover.displayErrorMessage('Unable to select folder: ' + errorObj.message);
      }
      return null;
    }
  }
  /* Render the React UI into the active root container */
  static renderUi() {
    if (HDLmWebpageImpsImprover.reactRoot == null)
      return;
    let uiElement = HDLmWebpageImpsImprover.buildUiElement();
    HDLmReactEight.renderReact(HDLmWebpageImpsImprover.reactRoot, uiElement);
  }
  /* Reset all of the phase two progress information */
  static resetProgress() {
    HDLmWebpageImpsImprover.phaseTwoActive = false;
    HDLmWebpageImpsImprover.phaseTwoCurrent = 0;
    HDLmWebpageImpsImprover.phaseTwoDone = 0;
    HDLmWebpageImpsImprover.phaseTwoDurations = [];
    HDLmWebpageImpsImprover.phaseTwoStartMillis = 0;
    HDLmWebpageImpsImprover.phaseTwoStarted = false;
    HDLmWebpageImpsImprover.phaseTwoTotal = 0;
  }
  /* Phase one. Create the improved webpage and the list of improvements,
     display the improved webpage in the third tab, and save the list of
     improvements. Returns true if phase one worked. */
  static async runPhaseOne(directoryHandle, isoDate, isoTime) {
    let aiResult = null;
    let desiredImprovements;
    let undesiredImprovements;
    [desiredImprovements, undesiredImprovements] =
      HDLmWebpageImpsImprover.getDesiredAndUndesired(HDLmWebpageImpsImprover.improvementsObj);
    try {
      aiResult = await HDLmAI.openRouterModifyWebpageV1(HDLmWebpageImpsImprover.originalUrl,
                                                        HDLmWebpageImpsImprover.originalHtml,
                                                        HDLmWebpageImpsImprover.suggestionText,
                                                        useAIVersionWimWIV1,
                                                        openRouterChatTemplatesWimWIV1,
                                                        openRouterResponseFormatTypeJsonObjectWimWIV1,
                                                        openRouterResponseJsonSchemaImproverWimWIV1,
                                                        desiredImprovements,
                                                        undesiredImprovements);
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebpageImpsImprover.displayErrorMessage('Error improving webpage: ' + errorObj.message);
      return false;
    }
    if (aiResult == null || typeof(aiResult) == 'string') {
      let errorText = (typeof(aiResult) == 'string') ? aiResult : 'No result returned from AI';
      HDLmWebpageImpsImprover.displayErrorMessage('Error improving webpage: ' + errorText);
      return false;
    }
    if (typeof(aiResult['improvedHtml']) != 'string' || aiResult['improvedHtml'] == '') {
      HDLmWebpageImpsImprover.displayErrorMessage('No improved HTML returned from AI');
      return false;
    }
    let improvedHtml = HDLmWebpageImpsImprover.addBaseUrl(aiResult['improvedHtml'],
                                                          HDLmWebpageImpsImprover.originalUrl);
    improvedHtml = HDLmWebpageImpsImprover.addGoogleAnalyticsTag(improvedHtml);
    HDLmWebpageImpsImprover.improvedHtml = improvedHtml;
    /* If there were desired changes, the returned improvements replace the
       existing improvements. Otherwise the returned improvements are added
       to the existing improvements. */
    let newOuterObj = null;
    if (desiredImprovements == '')
      newOuterObj = HDLmWebpageImpsImprover.improvementsObj;
    let returnedImprovements = aiResult['improvements'];
    if (Array.isArray(returnedImprovements)) {
      for (let improvementItem of returnedImprovements) {
        if (improvementItem == null)
          continue;
        let whatText = (typeof(improvementItem['What']) == 'string') ? improvementItem['What'] : '';
        let whyText = (typeof(improvementItem['Why']) == 'string') ? improvementItem['Why'] : '';
        let hashText = (typeof(improvementItem['Hash']) == 'string') ? improvementItem['Hash'] : '';
        newOuterObj = HDLmImprovements.possiblyAddImprovement(newOuterObj,
                                                              whyText,
                                                              whatText,
                                                              hashText);
      }
    }
    if (newOuterObj == null)
      newOuterObj = HDLmImprovements.buildOuterObject(null);
    if (desiredImprovements != '') {
      for (let improvementObj of newOuterObj['Improvements'])
        improvementObj['Wanted'] = true;
    }
    HDLmWebpageImpsImprover.improvementsObj = newOuterObj;
    let storageSuffix = HDLmWebpageImpsImprover.getModifiedWebsiteUrl(HDLmWebpageImpsImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(newOuterObj, storageSuffix);
    let improvementsFileName = 'improvements_' + isoDate + '_' + isoTime + '.json';
    let improvementsError = await HDLmWebpageImpsImprover.saveFileToDirectory(directoryHandle,
                                                                             improvementsFileName,
                                                                             JSON.stringify(newOuterObj, null, 2));
    if (improvementsError != null)
      HDLmWebpageImpsImprover.displayErrorMessage(improvementsError);
    let displayHtml = HDLmWebpageImpsImprover.addHighlightCode(improvedHtml, newOuterObj);
    let improvedTab = window.open('', '_blank');
    if (improvedTab != null) {
      improvedTab.document.open();
      improvedTab.document.write(displayHtml);
      improvedTab.document.close();
      HDLmWebpageImpsImprover.improvedTabWindow = improvedTab;
    }
    else
      HDLmWebpageImpsImprover.displayErrorMessage('The browser blocked the tab for the improved webpage. Please allow pop-ups for this site.');
    HDLmWebpageImpsImprover.storeRule(improvedHtml);
    HDLmWebpageImpsImprover.renderUi();
    return true;
  }
  /* Phase two. Apply each wanted improvement (one at a time) to the original
     webpage and save the generated HTML. The Undesired changes field is
     always empty and the Desired changes field has just the current
     improvement. Improvements returned by the host AI are ignored. */
  static async runPhaseTwo(directoryHandle) {
    let outerObj = HDLmWebpageImpsImprover.improvementsObj;
    let improvementsList = [];
    if (outerObj != null && Array.isArray(outerObj['Improvements']))
      improvementsList = outerObj['Improvements'].filter((improvementObj) => improvementObj != null &&
                                                                              improvementObj['Wanted'] !== false &&
                                                                              typeof(improvementObj['What']) == 'string' &&
                                                                              improvementObj['What'] != '');
    HDLmWebpageImpsImprover.phaseTwoStarted = true;
    HDLmWebpageImpsImprover.phaseTwoTotal = improvementsList.length;
    HDLmWebpageImpsImprover.phaseTwoDone = 0;
    HDLmWebpageImpsImprover.phaseTwoDurations = [];
    HDLmWebpageImpsImprover.renderUi();
    if (improvementsList.length == 0)
      return;
    let failedNumbers = [];
    let progressTimer = setInterval(() => HDLmWebpageImpsImprover.renderUi(), 500);
    try {
      for (let i = 0; i < improvementsList.length; i++) {
        let improvementNumber = i + 1;
        HDLmWebpageImpsImprover.phaseTwoActive = true;
        HDLmWebpageImpsImprover.phaseTwoCurrent = improvementNumber;
        HDLmWebpageImpsImprover.phaseTwoStartMillis = Date.now();
        HDLmWebpageImpsImprover.renderUi();
        let phaseTwoWorked = false;
        try {
          let aiResult = await HDLmAI.openRouterModifyWebpageV1(HDLmWebpageImpsImprover.originalUrl,
                                                                HDLmWebpageImpsImprover.originalHtml,
                                                                HDLmWebpageImpsImprover.suggestionText,
                                                                useAIVersionWimWIV1,
                                                                openRouterChatTemplatesWimWIV1,
                                                                openRouterResponseFormatTypeJsonObjectWimWIV1,
                                                                openRouterResponseJsonSchemaImproverWimWIV1,
                                                                improvementsList[i]['What'],
                                                                '');
          if (aiResult != null &&
              typeof(aiResult) != 'string' &&
              typeof(aiResult['improvedHtml']) == 'string' &&
              aiResult['improvedHtml'] != '') {
            let improvedHtml = HDLmWebpageImpsImprover.addBaseUrl(aiResult['improvedHtml'],
                                                                  HDLmWebpageImpsImprover.originalUrl);
            improvedHtml = HDLmWebpageImpsImprover.addGoogleAnalyticsTag(improvedHtml);
            let fileName = 'improvement' + improvementNumber + '_' + HDLmWebpageImpsImprover.getGmtStamp() + '.html';
            let saveError = await HDLmWebpageImpsImprover.saveFileToDirectory(directoryHandle,
                                                                             fileName,
                                                                             improvedHtml);
            if (saveError != null)
              console.error(saveError);
            else {
              phaseTwoWorked = true;
              HDLmWebpageImpsImprover.storeRule(improvedHtml);
            }
          }
          else
            console.error('No improved HTML returned for improvement ' + improvementNumber);
        }
        catch (errorObj) {
          console.error(errorObj);
        }
        if (!phaseTwoWorked)
          failedNumbers.push(improvementNumber);
        HDLmWebpageImpsImprover.phaseTwoDurations.push(Date.now() - HDLmWebpageImpsImprover.phaseTwoStartMillis);
        HDLmWebpageImpsImprover.phaseTwoDone = improvementNumber;
        HDLmWebpageImpsImprover.renderUi();
      }
    }
    finally {
      clearInterval(progressTimer);
      HDLmWebpageImpsImprover.phaseTwoActive = false;
      HDLmWebpageImpsImprover.renderUi();
    }
    if (failedNumbers.length > 0)
      HDLmWebpageImpsImprover.displayErrorMessage('These improvements could not be applied: ' + failedNumbers.join(', '));
  }
  /* Write a string to a file inside the selected directory handle */
  static async saveFileToDirectory(directoryHandle, fileName, fileContent) {
    try {
      let fileHandle = await directoryHandle.getFileHandle(fileName, { 'create': true });
      let writable = await fileHandle.createWritable();
      await writable.write(fileContent);
      await writable.close();
      return null;
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'An error occurred while saving ' + fileName + ': ' + errorObj.message;
    }
  }
  /* Determine whether HDLmWebpageImpsImprover should run for the given pathname */
  static shouldProgramRun(pathName) {
    if (typeof(pathName) != 'string')
      return false;
    let lowerPath = pathName.toLowerCase();
    if (lowerPath.endsWith('index.html'))
      return true;
    if (lowerPath.indexOf('/webpageimpsimprover') >= 0 ||
        lowerPath.indexOf('/revenueimproverimps') >= 0)
      return true;
    return false;
  }
  /* Store a webpage rule for the improved HTML if the create rules checkbox
     is checked. The checkbox works even if no URL was entered. */
  static storeRule(webpageStr) {
    if (!HDLmWebpageImpsImprover.createRuleChecked)
      return;
    try {
      HDLmHtml.storeWebpageRule({
        'urlStr': HDLmWebpageImpsImprover.originalUrl,
        'webpageStr': webpageStr
      });
    }
    catch (errorObj) {
      console.error(errorObj);
    }
  }
  /* Validate and normalize a user-entered URL string */
  static validateAndNormalizeUrl(rawUrl) {
    if (typeof(rawUrl) != 'string')
      return [null, 'The entered URL is not a string'];
    let trimmedUrl = rawUrl.trim();
    if (trimmedUrl == '')
      return [null, 'Please enter a URL'];
    let candidateUrl = trimmedUrl;
    if (candidateUrl.startsWith('//'))
      candidateUrl = 'https:' + candidateUrl;
    else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidateUrl))
      candidateUrl = 'https://' + candidateUrl;
    let urlObj = null;
    try {
      urlObj = new URL(candidateUrl);
    }
    catch (errorObj) {
      return [null, 'Invalid URL: ' + errorObj.message];
    }
    if (urlObj.protocol != 'http:' && urlObj.protocol != 'https:')
      return [null, 'Invalid URL protocol: ' + urlObj.protocol];
    let hostName = urlObj.hostname;
    if (hostName == null || hostName == '' || hostName.indexOf(' ') >= 0)
      return [null, 'Invalid URL host name'];
    if (hostName.toLowerCase() != 'localhost' && hostName.indexOf('.') < 0)
      return [null, 'Invalid URL host name: ' + hostName];
    return [urlObj.href, null];
  }
  /* Add a visibilitychange event listener to the window */
  static visibilityChangeAdd() {
    window.addEventListener('visibilitychange', (event) => {
      HDLmWebpageImpsImprover.visibilityChangeDone(event);
    });
  }
  /* Handle visibilitychange events */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebpageImpsImprover.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebpageImpsImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden' &&
        HDLmWebpageImpsImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebpageImpsImprover.visibilityChangeHiddenCount > HDLmWebpageImpsImprover.visibilityChangeVisibleCount &&
        HDLmWebpageImpsImprover.visibilityChangeResolveFunction != null)
      HDLmWebpageImpsImprover.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
HDLmWebpageImpsImprover.beforeUnloadResolveFunction = null;
HDLmWebpageImpsImprover.createRuleChecked = false;
HDLmWebpageImpsImprover.directoryHandle = null;
HDLmWebpageImpsImprover.enteredUrlText = '';
HDLmWebpageImpsImprover.highlightTimers = {};
HDLmWebpageImpsImprover.improvedHtml = null;
HDLmWebpageImpsImprover.improvedTabWindow = null;
HDLmWebpageImpsImprover.improvementsObj = null;
HDLmWebpageImpsImprover.isFetchingUrl = false;
HDLmWebpageImpsImprover.isImproving = false;
HDLmWebpageImpsImprover.originalHtml = null;
HDLmWebpageImpsImprover.originalTabWindow = null;
HDLmWebpageImpsImprover.originalUrl = '';
HDLmWebpageImpsImprover.phaseTwoActive = false;
HDLmWebpageImpsImprover.phaseTwoCurrent = 0;
HDLmWebpageImpsImprover.phaseTwoDone = 0;
HDLmWebpageImpsImprover.phaseTwoDurations = [];
HDLmWebpageImpsImprover.phaseTwoStartMillis = 0;
HDLmWebpageImpsImprover.phaseTwoStarted = false;
HDLmWebpageImpsImprover.phaseTwoTotal = 0;
HDLmWebpageImpsImprover.reactRoot = null;
HDLmWebpageImpsImprover.suggestionText = '';
HDLmWebpageImpsImprover.urlValid = false;
HDLmWebpageImpsImprover.visibilityChangeHiddenCount = 0;
HDLmWebpageImpsImprover.visibilityChangeResolveFunction = null;
HDLmWebpageImpsImprover.visibilityChangeVisibleCount = 0;
