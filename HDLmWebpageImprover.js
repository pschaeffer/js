/**
 * HDLmWebpageImprover short summary.
 *
 * HDLmWebpageImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
const useAIVersionWpiWIV1 = 'openRouterWpiWIV1';
const headingWpiWIV1 = {
  'pageText': 'Page Revenue Improver'
};
const helpTextWpiWIV1 = {
  'url': 'Enter URL to improve',
  'suggestion': 'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the page revenue improver',
  'createRule': 'Create a rule for the updated page',
  'improveButton': 'Convert the original webpage into an improved webpage and list of improvements',
  'saveHtmlButton': 'Save the original and improved webpages',
  'saveImprovementsButton': 'Save the current list of improvements',
  'loadImprovementsButton': 'Load and merge improvements from a file',
  'noImprovements': 'No improvements so far'
};
const openRouterChatTemplatesWpiWIV1 = {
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
const openRouterResponseFormatTypeJsonObjectWpiWIV1 = {
  'type': 'json_object'
};
const openRouterResponseJsonSchemaImproverWpiWIV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'webpageImproverSchema',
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
/* The HDLmWebpageImprover class provides static methods for improving
   a webpage to increase conversion rates and revenue. No instances
   of this class are ever created. */
class HDLmWebpageImprover {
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
     using HDLmGAWpiTag and the GMT date and time separated by underscores */
  static addGoogleAnalyticsTag(htmlStr) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    let now = new Date();
    let gmtDate = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let gmtTime = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    let gaTag = 'HDLmGAWpiTag_' + gmtDate + '_' + gmtTime;
    let gaScript = '<script>' +
                   '(function() {' +
                   '  var tagValue = "' + gaTag + '";' +
                   '  if (typeof gtag === "function") {' +
                   '    gtag("event", tagValue, { "event_category": "HDLmGAWpiTag", "event_label": tagValue });' +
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
     right before the closing head tag for the third browser tab */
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
      HDLmWebpageImprover.beforeUnloadDone(event);
    });
  }
  /* Handle the beforeunload event */
  static beforeUnloadDone(event) {
    if (HDLmWebpageImprover.beforeUnloadResolveFunction != null)
      HDLmWebpageImprover.beforeUnloadResolveFunction('The browser was closed');
  }
  /* Build the complete React UI element using HDLmReactFive */
  static buildUiElement() {
    let headingElement = HDLmReactFive.buildHeadingElement('h2', headingWpiWIV1['pageText']);
    let urlLabelElement = HDLmReactFive.buildLabelElement('hdlmUrlInputWpiWIV1',
                                                          helpTextWpiWIV1['url'],
                                                          helpTextWpiWIV1['url']);
    let urlInputElement = HDLmReactFive.buildInputElement('hdlmUrlInputWpiWIV1',
                                                          HDLmWebpageImprover.enteredUrlText,
                                                          HDLmWebpageImprover.handleUrlChange,
                                                          HDLmWebpageImprover.handleUrlKeyDown,
                                                          helpTextWpiWIV1['url'],
                                                          true);
    let urlDivElement = HDLmReactFive.putElementsInDiv(0, [urlLabelElement, urlInputElement]);
    let suggestionLabelElement = HDLmReactFive.buildLabelElement('hdlmSuggestionTextAreaWpiWIV1',
                                                                 helpTextWpiWIV1['suggestion'],
                                                                 helpTextWpiWIV1['suggestion']);
    let suggestionTextAreaElement = HDLmReactFive.buildTextAreaElement('hdlmSuggestionTextAreaWpiWIV1',
                                                                       HDLmWebpageImprover.suggestionText,
                                                                       helpTextWpiWIV1['suggestionPlaceholder'],
                                                                       HDLmWebpageImprover.handleSuggestionChange,
                                                                       6,
                                                                       80,
                                                                       helpTextWpiWIV1['suggestion']);
    let suggestionDivElement = HDLmReactFive.putElementsInDiv(20, [suggestionLabelElement, suggestionTextAreaElement]);
    let checkboxElement = HDLmReactFive.buildCheckboxElement('hdlmCreateRuleCheckboxWpiWIV1',
                                                             helpTextWpiWIV1['createRule'],
                                                             HDLmWebpageImprover.handleCreateRuleChange,
                                                             helpTextWpiWIV1['createRule']);
    let checkboxDivElement = HDLmReactFive.putElementsInDiv(15, [checkboxElement]);
    let improveDisabled = !HDLmWebpageImprover.urlValid ||
                          HDLmWebpageImprover.originalHtml == null;
    let saveHtmlDisabled = HDLmWebpageImprover.improvedHtml == null;
    let improveButtonElement = HDLmReactFive.buildButtonElement('hdlmImproveButtonWpiWIV1',
                                                                'Improve (generate HTML)',
                                                                HDLmWebpageImprover.handleImproveClick,
                                                                improveDisabled,
                                                                helpTextWpiWIV1['improveButton']);
    let saveHtmlButtonElement = HDLmReactFive.buildButtonElement('hdlmSaveHtmlButtonWpiWIV1',
                                                                 'Save (generated HTML)',
                                                                 HDLmWebpageImprover.handleSaveHtmlClick,
                                                                 saveHtmlDisabled,
                                                                 helpTextWpiWIV1['saveHtmlButton']);
    let saveImprovementsButtonElement = HDLmReactFive.buildButtonElement('hdlmSaveImprovementsButtonWpiWIV1',
                                                                         'Save (improvements)',
                                                                         HDLmWebpageImprover.handleSaveImprovementsClick,
                                                                         false,
                                                                         helpTextWpiWIV1['saveImprovementsButton']);
    let loadImprovementsButtonElement = HDLmReactFive.buildButtonElement('hdlmLoadImprovementsButtonWpiWIV1',
                                                                         'Load (improvements)',
                                                                         HDLmWebpageImprover.handleLoadImprovementsClick,
                                                                         false,
                                                                         helpTextWpiWIV1['loadImprovementsButton']);
    let buttonsDivElement = HDLmReactFive.putElementsInDiv(25, [improveButtonElement,
                                                                saveHtmlButtonElement,
                                                                saveImprovementsButtonElement,
                                                                loadImprovementsButtonElement]);
    let spinnerDivElement = null;
    if (HDLmWebpageImprover.isImproving) {
      let spinnerElement = HDLmReactFive.buildSpinnerElement('hdlmSpinnerWpiWIV1');
      spinnerDivElement = HDLmReactFive.putElementsInDiv(20, [spinnerElement]);
    }
    let improvementsContentElement;
    let improvementsCount = HDLmImprovements.countImprovements(HDLmWebpageImprover.improvementsObj);
    if (improvementsCount == null || improvementsCount == 0) {
      improvementsContentElement = HDLmReactFive.buildTextElement('div', null, helpTextWpiWIV1['noImprovements']);
    }
    else {
      let handlersObj = {
        'onClick': HDLmWebpageImprover.handleImprovementClick,
        'onDelete': HDLmWebpageImprover.handleImprovementDelete,
        'onKeyDown': HDLmWebpageImprover.handleImprovementKeyDown,
        'onWanted': HDLmWebpageImprover.handleImprovementWanted
      };
      improvementsContentElement = HDLmReactFive.buildImprovementsElement(HDLmWebpageImprover.improvementsObj['Improvements'],
                                                                          handlersObj);
    }
    let improvementsDivElement = HDLmReactFive.putElementsInDiv(25, [improvementsContentElement]);
    return HDLmReactFive.putElementsInFragment([headingElement,
                                                urlDivElement,
                                                suggestionDivElement,
                                                checkboxDivElement,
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
  /* Track changes to the create-rule checkbox */
  static handleCreateRuleChange(event) {
    HDLmWebpageImprover.createRuleChecked = event.target.checked;
  }
  /* Handle clicks on the Improve (generate HTML) button */
  static async handleImproveClick() {
    if (HDLmWebpageImprover.isImproving)
      return;
    if (!HDLmWebpageImprover.urlValid || HDLmWebpageImprover.originalHtml == null)
      return;
    HDLmWebpageImprover.isImproving = true;
    HDLmWebpageImprover.renderUi();
    let aiResult = null;
    try {
      let desiredImprovements;
      let undesiredImprovements;
      [desiredImprovements, undesiredImprovements] =
        HDLmWebpageImprover.getDesiredAndUndesired(HDLmWebpageImprover.improvementsObj);
      aiResult = await HDLmAI.openRouterModifyWebpageV1(HDLmWebpageImprover.originalUrl,
                                                        HDLmWebpageImprover.originalHtml,
                                                        HDLmWebpageImprover.suggestionText,
                                                        useAIVersionWpiWIV1,
                                                        openRouterChatTemplatesWpiWIV1,
                                                        openRouterResponseFormatTypeJsonObjectWpiWIV1,
                                                        openRouterResponseJsonSchemaImproverWpiWIV1,
                                                        desiredImprovements,
                                                        undesiredImprovements);
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebpageImprover.displayErrorMessage('Error improving webpage: ' + errorObj.message);
      HDLmWebpageImprover.isImproving = false;
      HDLmWebpageImprover.renderUi();
      return;
    }
    HDLmWebpageImprover.isImproving = false;
    if (aiResult == null || typeof(aiResult) == 'string') {
      let errorText = (typeof(aiResult) == 'string') ? aiResult : 'No result returned from AI';
      HDLmWebpageImprover.displayErrorMessage('Error improving webpage: ' + errorText);
      HDLmWebpageImprover.renderUi();
      return;
    }
    if (typeof(aiResult['improvedHtml']) != 'string' || aiResult['improvedHtml'] == '') {
      HDLmWebpageImprover.displayErrorMessage('No improved HTML returned from AI');
      HDLmWebpageImprover.renderUi();
      return;
    }
    let improvedHtml = HDLmWebpageImprover.addBaseUrl(aiResult['improvedHtml'],
                                                      HDLmWebpageImprover.originalUrl);
    improvedHtml = HDLmWebpageImprover.addGoogleAnalyticsTag(improvedHtml);
    HDLmWebpageImprover.improvedHtml = improvedHtml;
    let newOuterObj = null;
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
    for (let improvementObj of newOuterObj['Improvements'])
      improvementObj['Wanted'] = true;
    HDLmWebpageImprover.improvementsObj = newOuterObj;
    let storageSuffix = HDLmWebpageImprover.getModifiedWebsiteUrl(HDLmWebpageImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(newOuterObj, storageSuffix);
    let displayHtml = HDLmWebpageImprover.addHighlightCode(HDLmWebpageImprover.improvedHtml,
                                                           newOuterObj);
    let improvedTab = window.open('', '_blank');
    if (improvedTab != null) {
      improvedTab.document.open();
      improvedTab.document.write(displayHtml);
      improvedTab.document.close();
      HDLmWebpageImprover.improvedTabWindow = improvedTab;
    }
    else
      HDLmWebpageImprover.displayErrorMessage('The browser blocked the tab for the improved webpage. Please allow pop-ups for this site.');
    if (HDLmWebpageImprover.createRuleChecked) {
      HDLmHtml.storeWebpageRule({
        'urlStr': HDLmWebpageImprover.originalUrl,
        'webpageStr': HDLmWebpageImprover.improvedHtml
      });
    }
    HDLmWebpageImprover.renderUi();
  }
  /* Send hilite and delayed normal messages to the third tab when an
     improvement is clicked */
  static handleImprovementClick(improvementObj) {
    if (improvementObj == null)
      return;
    let hashCode = improvementObj['Hash'];
    if (typeof(hashCode) != 'string' || hashCode == '')
      return;
    let improvedTab = HDLmWebpageImprover.improvedTabWindow;
    if (improvedTab == null || improvedTab.closed)
      return;
    improvedTab.postMessage(hashCode + ' hilite', '*');
    setTimeout(() => {
      if (HDLmWebpageImprover.improvedTabWindow != null &&
          !HDLmWebpageImprover.improvedTabWindow.closed) {
        HDLmWebpageImprover.improvedTabWindow.postMessage(hashCode + ' normal', '*');
      }
    }, 30000);
  }
  /* Delete a single improvement by zero-based index */
  static handleImprovementDelete(rowIndex) {
    let outerObj = HDLmWebpageImprover.improvementsObj;
    if (outerObj == null || !Array.isArray(outerObj['Improvements']))
      return;
    if (rowIndex < 0 || rowIndex >= outerObj['Improvements'].length)
      return;
    outerObj = HDLmImprovements.deleteImprovement(outerObj, rowIndex);
    HDLmWebpageImprover.improvementsObj = outerObj;
    let storageSuffix = HDLmWebpageImprover.getModifiedWebsiteUrl(HDLmWebpageImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(outerObj, storageSuffix);
    HDLmWebpageImprover.renderUi();
  }
  /* Delete an improvement when the Delete key is pressed on its row */
  static handleImprovementKeyDown(event, rowIndex) {
    if (event.key != 'Delete')
      return;
    event.preventDefault();
    event.stopPropagation();
    HDLmWebpageImprover.handleImprovementDelete(rowIndex);
  }
  /* Update the Wanted boolean of an improvement and persist to storage */
  static handleImprovementWanted(rowIndex, wantedBool) {
    let outerObj = HDLmWebpageImprover.improvementsObj;
    if (outerObj == null || !Array.isArray(outerObj['Improvements']))
      return;
    if (rowIndex < 0 || rowIndex >= outerObj['Improvements'].length)
      return;
    let nowIso = new Date().toISOString();
    let improvementObj = outerObj['Improvements'][rowIndex];
    improvementObj['Wanted'] = wantedBool;
    improvementObj['Last Modified'] = nowIso;
    outerObj['Last Modified'] = nowIso;
    let storageSuffix = HDLmWebpageImprover.getModifiedWebsiteUrl(HDLmWebpageImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(outerObj, storageSuffix);
    HDLmWebpageImprover.renderUi();
  }
  /* Load improvements from a file and merge using possiblyAddImprovement */
  static async handleLoadImprovementsClick() {
    let loadedObj = await HDLmImprovements.loadImprovements();
    if (loadedObj == null)
      return;
    if (!Array.isArray(loadedObj['Improvements'])) {
      HDLmWebpageImprover.displayErrorMessage('The selected file does not contain valid improvements');
      return;
    }
    let currentObj = HDLmWebpageImprover.improvementsObj;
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
    HDLmWebpageImprover.improvementsObj = currentObj;
    let storageSuffix = HDLmWebpageImprover.getModifiedWebsiteUrl(HDLmWebpageImprover.originalUrl);
    if (storageSuffix != '')
      HDLmImprovements.putImprovements(currentObj, storageSuffix);
    HDLmWebpageImprover.renderUi();
  }
  /* Save original, original with base, and improved HTML files */
  static async handleSaveHtmlClick() {
    if (HDLmWebpageImprover.improvedHtml == null)
      return;
    if (typeof(window.showDirectoryPicker) != 'function') {
      HDLmWebpageImprover.displayErrorMessage('Folder selection is not supported in this browser');
      return;
    }
    let directoryHandle = null;
    try {
      directoryHandle = await window.showDirectoryPicker({ 'mode': 'readwrite' });
    }
    catch (errorObj) {
      if (errorObj.name != 'AbortError') {
        console.error(errorObj);
        HDLmWebpageImprover.displayErrorMessage('Unable to select folder: ' + errorObj.message);
      }
      return;
    }
    let isoDate = HDLmUtility.getIsoDate();
    let isoTime = HDLmUtility.getIsoTime();
    let origFileName = 'original_webpage_' + isoDate + '_' + isoTime + '.html';
    let origError = await HDLmWebpageImprover.saveFileToDirectory(directoryHandle,
                                                                 origFileName,
                                                                 HDLmWebpageImprover.originalHtml);
    if (origError != null) {
      HDLmWebpageImprover.displayErrorMessage(origError);
      return;
    }
    let originalWithBase = HDLmWebpageImprover.addBaseUrl(HDLmWebpageImprover.originalHtml,
                                                          HDLmWebpageImprover.originalUrl);
    let origBaseFileName = 'original_webpage_withbase_' + isoDate + '_' + isoTime + '.html';
    let origBaseError = await HDLmWebpageImprover.saveFileToDirectory(directoryHandle,
                                                                     origBaseFileName,
                                                                     originalWithBase);
    if (origBaseError != null) {
      HDLmWebpageImprover.displayErrorMessage(origBaseError);
      return;
    }
    let saveError = await HDLmHtml.saveHtml('improved_webpage',
                                            HDLmWebpageImprover.improvedHtml,
                                            directoryHandle);
    if (saveError != null) {
      HDLmWebpageImprover.displayErrorMessage(saveError);
      return;
    }
    let improvementsObj = HDLmImprovements.buildOuterObject(HDLmWebpageImprover.improvementsObj);
    let improvementsFileName = 'improvements_' + isoDate + '_' + isoTime + '.json';
    let improvementsError = await HDLmWebpageImprover.saveFileToDirectory(directoryHandle,
                                                                         improvementsFileName,
                                                                         JSON.stringify(improvementsObj, null, 2));
    if (improvementsError != null)
      HDLmWebpageImprover.displayErrorMessage(improvementsError);
  }
  /* Save the current improvements list using HDLmImprovements */
  static async handleSaveImprovementsClick() {
    let outerObj = HDLmWebpageImprover.improvementsObj;
    if (outerObj == null || HDLmImprovements.countImprovements(outerObj) == 0) {
      HDLmWebpageImprover.displayErrorMessage('No improvements to save');
      return;
    }
    let saveError = await HDLmImprovements.saveImprovements(outerObj);
    if (saveError != null)
      HDLmWebpageImprover.displayErrorMessage(saveError);
  }
  /* Track changes to the suggestion textarea */
  static handleSuggestionChange(event) {
    HDLmWebpageImprover.suggestionText = event.target.value;
  }
  /* Track changes to the URL input box and invalidate prior URL fetch */
  static handleUrlChange(event) {
    HDLmWebpageImprover.enteredUrlText = event.target.value;
    if (HDLmWebpageImprover.urlValid || HDLmWebpageImprover.originalHtml != null) {
      HDLmWebpageImprover.urlValid = false;
      HDLmWebpageImprover.originalHtml = null;
      HDLmWebpageImprover.improvedHtml = null;
      HDLmWebpageImprover.renderUi();
    }
  }
  /* Validate and fetch the entered URL when the Enter key is pressed */
  static async handleUrlKeyDown(event) {
    if (event.key != 'Enter')
      return;
    if (HDLmWebpageImprover.isFetchingUrl)
      return;
    HDLmWebpageImprover.isFetchingUrl = true;
    try {
      let enteredText = event.target.value;
      let normalizedUrl;
      let validationError;
      [normalizedUrl, validationError] = HDLmWebpageImprover.validateAndNormalizeUrl(enteredText);
      if (validationError != null) {
        HDLmWebpageImprover.urlValid = false;
        HDLmWebpageImprover.originalHtml = null;
        HDLmWebpageImprover.improvedHtml = null;
        HDLmWebpageImprover.displayErrorMessage(validationError);
        HDLmWebpageImprover.renderUi();
        return;
      }
      HDLmWebpageImprover.enteredUrlText = normalizedUrl;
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
        HDLmWebpageImprover.urlValid = false;
        HDLmWebpageImprover.originalHtml = null;
        HDLmWebpageImprover.improvedHtml = null;
        HDLmWebpageImprover.displayErrorMessage('Failed to fetch URL (' + normalizedUrl + '): ' + errorObj.message);
        HDLmWebpageImprover.renderUi();
        return;
      }
      if (fetchedHtml == null || fetchedHtml.trim() == '') {
        HDLmWebpageImprover.urlValid = false;
        HDLmWebpageImprover.originalHtml = null;
        HDLmWebpageImprover.improvedHtml = null;
        HDLmWebpageImprover.displayErrorMessage('The fetched webpage is empty');
        HDLmWebpageImprover.renderUi();
        return;
      }
      HDLmWebpageImprover.originalUrl = normalizedUrl;
      HDLmWebpageImprover.originalHtml = fetchedHtml;
      HDLmWebpageImprover.urlValid = true;
      HDLmWebpageImprover.improvedHtml = null;
      HDLmWebpageImprover.improvedTabWindow = null;
      let storageSuffix = HDLmWebpageImprover.getModifiedWebsiteUrl(normalizedUrl);
      HDLmWebpageImprover.improvementsObj = HDLmImprovements.getImprovements(storageSuffix);
      HDLmWebpageImprover.originalTabWindow = window.open(normalizedUrl, '_blank');
      if (HDLmWebpageImprover.originalTabWindow == null)
        HDLmWebpageImprover.displayErrorMessage('The browser blocked the tab for the original webpage. Please allow pop-ups for this site and press Enter again.');
      window.focus();
      HDLmWebpageImprover.renderUi();
    }
    finally {
      HDLmWebpageImprover.isFetchingUrl = false;
    }
  }
  /* Entry point for the webpage revenue improver */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebpageImprover.shouldProgramRun(windowLocationPathName))
      return;
    window.focus();
    let stage = HDLmWebpageImproverStageTypes.getConfigs;
    HDLmWebpageImprover.nextStage(stage, null);
  }
  /* Execute stages of the webpage improver lifecycle */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    while (nextStageLoop) {
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebpageImprover.nextStage while loop ${stage}`);
      switch (stage) {
        case HDLmWebpageImproverStageTypes.getConfigs: {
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
          stage = HDLmWebpageImproverStageTypes.setTitle;
          break;
        }
        case HDLmWebpageImproverStageTypes.setTitle: {
          HDLmUtility.setHeader('');
          stage = HDLmWebpageImproverStageTypes.checkServerStatus;
          break;
        }
        case HDLmWebpageImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebpageImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebpageImprover.displayErrorMessage(errorText);
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebpageImproverStageTypes.showWebpageUi;
          break;
        }
        case HDLmWebpageImproverStageTypes.showWebpageUi: {
          HDLmWebpageImprover.reactRoot = HDLmReactFive.getRootContainer('leftAndRightPage');
          HDLmWebpageImprover.renderUi();
          window.focus();
          stage = HDLmWebpageImproverStageTypes.beforeUnload;
          break;
        }
        case HDLmWebpageImproverStageTypes.beforeUnload: {
          HDLmWebpageImprover.beforeUnloadAdd();
          let beforeUnloadResolveFunction;
          let beforeUnloadPromise = new Promise(function(resolve, reject) {
            beforeUnloadResolveFunction = resolve;
          });
          HDLmWebpageImprover.beforeUnloadResolveFunction = beforeUnloadResolveFunction;
          beforeUnloadPromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            let errorText = 'Before unload (the promise) was rejected';
            HDLmUtility.setErrorText(errorText);
          });
          stage = HDLmWebpageImproverStageTypes.visibilityChange;
          break;
        }
        case HDLmWebpageImproverStageTypes.visibilityChange: {
          HDLmWebpageImprover.visibilityChangeAdd();
          let visibilityChangeResolveFunction;
          let visibilityChangePromise = new Promise(function(resolve, reject) {
            visibilityChangeResolveFunction = resolve;
          });
          HDLmWebpageImprover.visibilityChangeResolveFunction = visibilityChangeResolveFunction;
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
  /* Render the React UI into the active root container */
  static renderUi() {
    if (HDLmWebpageImprover.reactRoot == null)
      return;
    let uiElement = HDLmWebpageImprover.buildUiElement();
    HDLmReactFive.renderReact(HDLmWebpageImprover.reactRoot, uiElement);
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
  /* Determine whether HDLmWebpageImprover should run for the given pathname */
  static shouldProgramRun(pathName) {
    if (typeof(pathName) != 'string')
      return false;
    let lowerPath = pathName.toLowerCase();
    if (lowerPath.endsWith('index.html'))
      return true;
    if (lowerPath.indexOf('/webpageimprover') >= 0 ||
        lowerPath.indexOf('/revenueimprover') >= 0)
      return true;
    return false;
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
      HDLmWebpageImprover.visibilityChangeDone(event);
    });
  }
  /* Handle visibilitychange events */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebpageImprover.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebpageImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden' &&
        HDLmWebpageImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebpageImprover.visibilityChangeHiddenCount > HDLmWebpageImprover.visibilityChangeVisibleCount &&
        HDLmWebpageImprover.visibilityChangeResolveFunction != null)
      HDLmWebpageImprover.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
HDLmWebpageImprover.beforeUnloadResolveFunction = null;
HDLmWebpageImprover.createRuleChecked = false;
HDLmWebpageImprover.enteredUrlText = '';
HDLmWebpageImprover.improvedHtml = null;
HDLmWebpageImprover.improvedTabWindow = null;
HDLmWebpageImprover.improvementsObj = null;
HDLmWebpageImprover.isFetchingUrl = false;
HDLmWebpageImprover.isImproving = false;
HDLmWebpageImprover.originalHtml = null;
HDLmWebpageImprover.originalTabWindow = null;
HDLmWebpageImprover.originalUrl = '';
HDLmWebpageImprover.reactRoot = null;
HDLmWebpageImprover.suggestionText = '';
HDLmWebpageImprover.urlValid = false;
HDLmWebpageImprover.visibilityChangeHiddenCount = 0;
HDLmWebpageImprover.visibilityChangeResolveFunction = null;
HDLmWebpageImprover.visibilityChangeVisibleCount = 0;