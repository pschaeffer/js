/**
 * HDLmWebpageImprover short summary.
 *
 * HDLmWebpageImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The following string controls what type and version of the AI code
   is used by the webpage improver. */
let useAIVersionWpiWIV1 = 'openRouterWpiWIV1';
/* The headings, prompts, and labels used by the webpage improver are set
   below. They are in this object so that they can be easily accessed
   and changed if needed. */
const headingWpiWIV1 = {
  'pageText': 'Page Revenue Improver',
  'urlPrompt': 'Enter URL to improve',
  'suggestionPrompt': 'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the page revenue improver',
  'createRulePrompt': 'Create a rule for the updated page',
  'improveButton': 'Improve (generate HTML)',
  'saveHtmlButton': 'Save (generated HTML)',
  'saveImprovementsButton': 'Save (improvements)',
  'loadImprovementsButton': 'Load (improvements)',
  'noImprovements': 'No improvements so far',
  'yes': 'Yes',
  'not': 'Not',
  'delete': 'Delete',
  'improvement': 'Improvement',
  'wanted': 'wanted'
};
/* The help text is set below. The help text is shown as a tooltip. */
const helpTextWpiWIV1 = {
  'url': 'Enter the URL of the webpage to improve and press the Enter key. ' +
         'The webpage is shown in another browser tab.',
  'suggestion': 'A suggestion is a short text phrase that describes how ' +
                'you would like the webpage to be improved.',
  'createRule': 'If this box is checked, a rule is created for the ' +
                'improved webpage after the webpage has been improved.',
  'improve': 'Create an improved version of the webpage and a list ' +
             'of the improvements that were made.',
  'saveHtml': 'Save the improved webpage and the original webpage.',
  'saveImprovements': 'Save the list of improvements to a file.',
  'loadImprovements': 'Load a list of improvements from a file and ' +
                      'merge the improvements with the existing improvements.'
};
/* The chat templates used by the webpage improver are set below. */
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
/* Build the JSON response format. This response format is 
   used to get JSON output from an LLM. */
const openRouterResponseFormatTypeJsonObjectWpiWIV1 = {
  'type': 'json_object'
};
/* Build the JSON schema for the structured output response format.
   The response has the improved HTML and a list of improvements. */
const openRouterResponseJsonSchemaImproverWpiWIV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'improverSchema',
    'description': 'Schema for an improved webpage and the list of improvements',
    'strict': true,
    'schema': {
      'type': 'object',
      'properties': {
        'improvedHtml': {
          'type': 'string',
          'description': 'The complete improved HTML'
        },
        'improvements': {
          'type': 'array',
          'description': 'A list of the improvements made to the webpage',
          'items': {
            'type': 'object',
            'properties': {
              'What': {
                'type': 'string',
                'description': 'What specific change was made'
              },
              'Why': {
                'type': 'string',
                'description': 'Why the change will increase conversion rates and revenue'
              },
              'Hash': {
                'type': 'string',
                'description': 'The DJB2 hash code (in hexadecimal) of the What and Why values with the HDLmClass prefix'
              }
            },
            'required': ['What', 'Why', 'Hash'],
            'additionalProperties': false
          }
        }
      },
      'required': ['improvedHtml', 'improvements'],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebpageImprover class doesn't actually create any objects. It does
   define a set of static methods that are used to improve a webpage. No 
   instances of this class can ever be created. */
class HDLmWebpageImprover {
  /* Add a base tag right after the head tag of the HTML. The base tag
     makes the relative links in the HTML work. The modified HTML is 
     returned to the caller. */
  static addBaseUrl(htmlStr, currentUrl) {
    let escapedUrl = currentUrl.replace(/&/g, '&amp;')
                               .replace(/"/g, '&quot;')
                               .replace(/</g, '&lt;')
                               .replace(/>/g, '&gt;');
    let baseTag = '<base href="' + escapedUrl + '">';
    let headMatch = htmlStr.match(/<head(\s[^>]*)?>/i);
    if (headMatch != null) {
      let insertPos = headMatch.index + headMatch[0].length;
      return htmlStr.substring(0, insertPos) + baseTag + htmlStr.substring(insertPos);
    }
    /* The HTML has no head section. Build a head section that has the
       base tag. */
    let htmlMatch = htmlStr.match(/<html(\s[^>]*)?>/i);
    if (htmlMatch != null) {
      let insertPos = htmlMatch.index + htmlMatch[0].length;
      return htmlStr.substring(0, insertPos) + '<head>' + baseTag + '</head>' + htmlStr.substring(insertPos);
    }
    return '<head>' + baseTag + '</head>' + htmlStr;
  }
  /* Add code that sends a tag to Google Analytics. The tag has the 
     text HDLmGAWpiTag and the current date and GMT time. The modified
     HTML is returned to the caller. */
  static addGaTag(htmlStr) {
    let tagStr = 'HDLmGAWpiTag-' + HDLmWebpageImprover.buildGmtDateTime();
    let codeLines = [
      '<script>',
      '(function() {',
      'var tag = "' + tagStr + '";',
      'if (typeof gtag === "function") {',
      'gtag("event", "HDLmGAWpiTag", { event_category: "HDLmGAWpiTag", event_label: tag });',
      '}',
      '})();',
      '</script>'
    ];
    return HDLmWebpageImprover.insertAtHeadEnd(htmlStr, codeLines.join('\n'));
  }
  /* Add a stylesheet for each improvement and the code that handles 
     inbound messages. The stylesheet makes an improvement flash. Each 
     stylesheet is disabled by the message handling code (not by an attribute 
     in the style header). A 'hilite' message enables a stylesheet and
     a 'normal' message disables a stylesheet. The code is added at the end 
     of the head section. This HTML is only used for display. The modified 
     HTML is returned to the caller. */
  static addHighlightCode(htmlStr, improvementsArray) {
    let codeLines = [];
    for (let improvementObj of improvementsArray) {
      let hashStr = improvementObj['Hash'];
      /* The hash is used in a class name and an id. Skip any hash 
         that has unexpected characters. */
      if (typeof(hashStr) != 'string' || /^[A-Za-z0-9_-]+$/.test(hashStr) == false)
        continue;
      codeLines.push('<style id="' + hashStr + 'Style" data-hdlm-improvement="true">');
      codeLines.push('.' + hashStr + ' { animation: ' + hashStr + 'Flash 1s linear infinite; }');
      codeLines.push('@keyframes ' + hashStr + 'Flash {');
      codeLines.push('0% { outline: 4px solid #ff0000; background-color: #ffff00; }');
      codeLines.push('50% { outline: 4px solid #ffffff; background-color: #ffffff; }');
      codeLines.push('100% { outline: 4px solid #ff0000; background-color: #ffff00; }');
      codeLines.push('}');
      codeLines.push('</style>');
    }
    codeLines.push('<script>');
    codeLines.push('(function() {');
    codeLines.push('var styleElements = document.querySelectorAll("style[data-hdlm-improvement]");');
    codeLines.push('for (var i = 0; i < styleElements.length; i++) {');
    codeLines.push('styleElements[i].disabled = true;');
    codeLines.push('}');
    codeLines.push('window.addEventListener("message", function(event) {');
    codeLines.push('if (event.source !== window.opener) {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('var data = event.data;');
    codeLines.push('if (typeof data !== "string") {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('var pos = data.lastIndexOf(" ");');
    codeLines.push('if (pos < 0) {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('var hashStr = data.substring(0, pos);');
    codeLines.push('var actionStr = data.substring(pos + 1);');
    codeLines.push('var styleElement = document.getElementById(hashStr + "Style");');
    codeLines.push('if (styleElement == null) {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('if (actionStr === "hilite") {');
    codeLines.push('styleElement.disabled = false;');
    codeLines.push('}');
    codeLines.push('if (actionStr === "normal") {');
    codeLines.push('styleElement.disabled = true;');
    codeLines.push('}');
    codeLines.push('});');
    codeLines.push('})();');
    codeLines.push('</script>');
    return HDLmWebpageImprover.insertAtHeadEnd(htmlStr, codeLines.join('\n'));
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     unloads the browser. */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebpageImprover.beforeUnloadDone(event);
    });
  }
  /* This routine is called when the user unloads the browser.
     The routine is used to resolve the promise that was created 
     before the user unloaded the browser. */
  static beforeUnloadDone(event) {
    if (HDLmWebpageImprover.beforeUnloadResolveFunction != null)
      HDLmWebpageImprover.beforeUnloadResolveFunction('The browser was closed');
  }
  /* Build a string with the current GMT date and time. The date and 
     time are separated by a dash. The parts of the date and the parts
     of the time are not separated by any character. */
  static buildGmtDateTime() {
    let isoStr = new Date().toISOString();
    let dateStr = isoStr.substring(0, 10).replace(/-/g, '');
    let timeStr = isoStr.substring(11, 19).replace(/:/g, '');
    return dateStr + '-' + timeStr;
  }
  /* Build a string from the 'What' values of the improvements that 
     have the 'Wanted' value passed by the caller. The values are 
     separated by a semicolon. An empty string is returned if no improvement 
     has the 'Wanted' value. */
  static buildImprovementsString(outerObj, wantedValue) {
    if (outerObj == null)
      return '';
    let whatArray = [];
    for (let improvementObj of outerObj['Improvements']) {
      if (improvementObj['Wanted'] === wantedValue)
        whatArray.push(improvementObj['What']);
    }
    return whatArray.join(';');
  }
  /* Check if the server is reachable by sending a
     HDLmGetSS message over HTTP GET. This routine
     returns true if the server is up and false if
     the server is down. */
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
  /* Check if a URL is minimally valid. This routine returns an error
     text message if the URL is not valid. If the URL is valid, then
     this routine returns an empty string. */
  static checkUrlValid(urlStr) {
    let urlObj;
    try {
      urlObj = new URL(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      return errorObj.message;
    }
    if (urlObj.protocol != 'http:' && urlObj.protocol != 'https:')
      return 'The URL must start with http:// or https://';
    let hostNameStr = urlObj.hostname;
    if (hostNameStr == '')
      return 'The URL does not have a host name';
    if (hostNameStr != 'localhost' && hostNameStr.indexOf('.') < 0)
      return 'The host name in the URL is not valid';
    return '';
  }
  /* Delete one improvement. The zero-based index of the improvement
     and the improvement object are passed by the caller. The improvement
     object is used to make sure that the improvement at the index is still
     the improvement that the user selected. That check ensures that an 
     improvement is never deleted twice and that the wrong improvement is
     never deleted. The updated improvements are stored. */
  static deleteImprovementAt(index, improvementObj) {
    let stateObj = HDLmWebpageImprover.stateObj;
    let outerObj = stateObj['improvementsObj'];
    if (outerObj == null || outerObj['Improvements'][index] !== improvementObj)
      return;
    outerObj = HDLmImprovements.deleteImprovement(outerObj, index);
    stateObj['improvementsObj'] = outerObj;
    HDLmWebpageImprover.storeImprovements(outerObj);
    HDLmWebpageImprover.renderUi();
  }
  /* This routine displays an error message passed
     to it. The error message is displayed as an
     alert box. */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Get the HTML of the original webpage. A failure is reported by
     throwing an error. There is no need to worry about CORS. */
  static async fetchOriginalHtml(urlStr) {
    let responseObj = await fetch(urlStr, { 'method': 'GET' });
    if (responseObj.ok == false)
      throw new Error('The server replied with status ' + responseObj.status);
    let htmlStr = await responseObj.text();
    return htmlStr;
  }
  /* Get the modified website URL. The protocol prefix (including the 
     '://') is removed. A path of '/' is replaced by an empty string. The 
     query string (including the question mark) and the fragment (including
     the pound sign) are removed. */
  static getModifiedWebsiteUrl(urlStr) {
    let urlObj = new URL(urlStr);
    let pathStr = urlObj.pathname;
    if (pathStr == '/')
      pathStr = '';
    return urlObj.host + pathStr;
  }
  /* This routine handles a change to the create rule checkbox. The
     checkbox works even if a URL has not been entered. */
  static handleCreateRuleChange(event) {
    HDLmWebpageImprover.stateObj['createRule'] = event.target.checked;
    HDLmWebpageImprover.renderUi();
  }
  /* This routine handles a click on the improve button. If improvement
     is already in progress, the click is ignored. */
  static handleImproveClick(event) {
    HDLmWebpageImprover.improveWebpage();
  }
  /* This routine handles a click on an improvement. A message is sent 
     to the improved webpage (the third tab). The message makes the 
     improvement flash. 30 seconds later, a message is sent that makes 
     the improvement normal again. */
  static handleImprovementClick(index, improvementObj) {
    let hashStr = improvementObj['Hash'];
    if (typeof(hashStr) != 'string' || hashStr == '')
      return;
    let timerObj = HDLmWebpageImprover.hiliteTimers;
    if (timerObj[hashStr] != null)
      clearTimeout(timerObj[hashStr]);
    HDLmWebpageImprover.sendHiliteMessage(hashStr, 'hilite');
    timerObj[hashStr] = setTimeout(() => {
      HDLmWebpageImprover.sendHiliteMessage(hashStr, 'normal');
      delete timerObj[hashStr];
    }, 30000);
  }
  /* This routine handles a click on the load improvements button. The
     improvements are loaded from a file and are merged with the existing
     improvements. */
  static async handleLoadClick(event) {
    let stateObj = HDLmWebpageImprover.stateObj;
    let loadedObj = await HDLmImprovements.loadImprovements();
    if (loadedObj == null)
      return;
    if (Array.isArray(loadedObj['Improvements']) == false) {
      HDLmWebpageImprover.displayErrorMessage('The file does not contain a list of improvements');
      return;
    }
    let mergedObj = HDLmWebpageImprover.mergeImprovements(stateObj['improvementsObj'], loadedObj);
    stateObj['improvementsObj'] = mergedObj;
    HDLmWebpageImprover.storeImprovements(mergedObj);
    HDLmWebpageImprover.renderUi();
  }
  /* This routine handles a key down event in a row of the improvements.
     The delete key deletes the improvement in all cases. */
  static handleRowKeyDown(event, index, improvementObj) {
    if (event.key != 'Delete')
      return;
    event.preventDefault();
    HDLmWebpageImprover.deleteImprovementAt(index, improvementObj);
  }
  /* This routine handles a click on the save generated HTML button.
     The user selects a folder. The original HTML is saved in the 
     folder first. The improved HTML is saved in the same folder. */
  static async handleSaveHtmlClick(event) {
    let stateObj = HDLmWebpageImprover.stateObj;
    if (stateObj['improvedHtml'] == null || stateObj['improving'] == true)
      return;
    if (typeof(window.showDirectoryPicker) != 'function') {
      HDLmWebpageImprover.displayErrorMessage('This browser can not save files in a folder');
      return;
    }
    let directoryHandle;
    try {
      directoryHandle = await window.showDirectoryPicker({ 'mode': 'readwrite' });
    }
    catch (errorObj) {
      if (errorObj.name != 'AbortError') {
        console.error(errorObj);
        HDLmWebpageImprover.displayErrorMessage('The folder could not be selected: ' + errorObj.message);
      }
      return;
    }
    let originalName = 'original_webpage-' + HDLmUtility.getIsoDate() + '-' + HDLmUtility.getIsoTime() + '.html';
    try {
      let fileHandle = await directoryHandle.getFileHandle(originalName, { 'create': true });
      let writable = await fileHandle.createWritable();
      await writable.write(stateObj['savedOriginalHtml']);
      await writable.close();
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebpageImprover.displayErrorMessage('The original webpage could not be saved: ' + errorObj.message);
      return;
    }
    let errorText = await HDLmHtml.saveHtml('improved_webpage', 
                                            stateObj['improvedHtml'], 
                                            directoryHandle);
    if (errorText != null)
      HDLmWebpageImprover.displayErrorMessage(errorText);
  }
  /* This routine handles a click on the save improvements button. */
  static async handleSaveImprovementsClick(event) {
    let outerObj = HDLmWebpageImprover.stateObj['improvementsObj'];
    if (HDLmImprovements.countImprovements(outerObj) == null || 
        HDLmImprovements.countImprovements(outerObj) == 0) {
      HDLmWebpageImprover.displayErrorMessage('There are no improvements to save');
      return;
    }
    try {
      await HDLmImprovements.saveImprovements(outerObj);
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebpageImprover.displayErrorMessage('The improvements could not be saved: ' + errorObj.message);
    }
  }
  /* This routine handles a change in the suggestion text area. The
     suggestion is saved. The text area is not controlled by React. 
     No render is needed. */
  static handleSuggestionChange(event) {
    HDLmWebpageImprover.stateObj['suggestionText'] = event.target.value;
  }
  /* This routine handles a change in the URL input area. The URL is not
     checked until the enter key is pressed. */
  static handleUrlChange(event) {
    HDLmWebpageImprover.stateObj['urlText'] = event.target.value;
    HDLmWebpageImprover.renderUi();
  }
  /* This routine handles a key down event in the URL input area. The 
     URL is only checked when the enter key is pressed. */
  static handleUrlKeyDown(event) {
    if (event.key != 'Enter')
      return;
    event.preventDefault();
    HDLmWebpageImprover.urlEnter(event.target);
  }
  /* This routine handles a change in the wanted value of an improvement.
     The 'Yes' radio button sets the wanted value to true and the 'Not'
     radio button sets the wanted value to false. The timestamps are
     updated and the improvements are stored. */
  static handleWantedChange(index, improvementObj, wantedValue) {
    let stateObj = HDLmWebpageImprover.stateObj;
    let outerObj = stateObj['improvementsObj'];
    if (outerObj == null || outerObj['Improvements'][index] !== improvementObj)
      return;
    let nowIso = new Date().toISOString();
    improvementObj['Wanted'] = wantedValue;
    improvementObj['Last Modified'] = nowIso;
    outerObj['Last Modified'] = nowIso;
    HDLmWebpageImprover.storeImprovements(outerObj);
    HDLmWebpageImprover.renderUi();
  }
  /* Check if the improve button should be enabled. The button is enabled 
     once a valid URL has been entered, the webpage for the URL has been 
     obtained, and the URL has not been changed since. */
  static improveEnabled() {
    let stateObj = HDLmWebpageImprover.stateObj;
    return stateObj['originalHtml'] != null &&
           stateObj['urlStr'] != null &&
           stateObj['urlText'] === stateObj['urlValidatedText'] &&
           stateObj['improving'] == false &&
           stateObj['urlBusy'] == false;
  }
  /* This routine improves the webpage. The improved webpage and the
     list of improvements are obtained from AI. The improved webpage 
     is shown in a new tab. The improvements replace the existing 
     improvements. If the user wants a rule, the rule is stored as
     the last step. Later clicks are ignored until the first click 
     is done. */
  static async improveWebpage() {
    let stateObj = HDLmWebpageImprover.stateObj;
    if (stateObj['improving'] == true || HDLmWebpageImprover.improveEnabled() == false)
      return;
    stateObj['improving'] = true;
    HDLmWebpageImprover.renderUi();
    let urlStr = stateObj['urlStr'];
    let originalHtml = stateObj['originalHtml'];
    let desiredStr = HDLmWebpageImprover.buildImprovementsString(stateObj['improvementsObj'], true);
    let undesiredStr = HDLmWebpageImprover.buildImprovementsString(stateObj['improvementsObj'], false);
    let aiResult = null;
    try {
      aiResult = await HDLmAI.openRouterModifyWebpageV1(urlStr,
                                                        originalHtml,
                                                        stateObj['suggestionText'],
                                                        useAIVersionWpiWIV1,
                                                        openRouterChatTemplatesWpiWIV1,
                                                        openRouterResponseFormatTypeJsonObjectWpiWIV1,
                                                        openRouterResponseJsonSchemaImproverWpiWIV1,
                                                        desiredStr,
                                                        undesiredStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      aiResult = null;
    }
    let errorText = '';
    if (aiResult == null)
      errorText = 'The webpage could not be improved';
    else if (typeof(aiResult) == 'string')
      errorText = 'The webpage could not be improved (' + aiResult + ')';
    else if (typeof(aiResult['improvedHtml']) != 'string' || aiResult['improvedHtml'] == '')
      errorText = 'The improved webpage was not returned';
    if (errorText != '') {
      stateObj['improving'] = false;
      HDLmWebpageImprover.renderUi();
      HDLmWebpageImprover.displayErrorMessage(errorText);
      return;
    }
    /* The base tag and the Google Analytics tag are added as soon as the 
       improved HTML is available. The result is the HTML that is saved
       and used for rules. */
    let improvedHtml = HDLmWebpageImprover.addBaseUrl(aiResult['improvedHtml'], urlStr);
    improvedHtml = HDLmWebpageImprover.addGaTag(improvedHtml);
    /* The new improvements replace the existing improvements. All of the 
       new improvements are wanted. */
    let outerObj = HDLmImprovements.buildOuterObject(null);
    let returnedArray = Array.isArray(aiResult['improvements']) ? aiResult['improvements'] : [];
    for (let returnedObj of returnedArray) {
      if (returnedObj == null)
        continue;
      let whatValue = (typeof(returnedObj['What']) == 'string') ? returnedObj['What'] : '';
      let whyValue = (typeof(returnedObj['Why']) == 'string') ? returnedObj['Why'] : '';
      let hashValue = (typeof(returnedObj['Hash']) == 'string') ? returnedObj['Hash'] : '';
      outerObj = HDLmImprovements.possiblyAddImprovement(outerObj, whyValue, whatValue, hashValue);
    }
    stateObj['improvementsObj'] = outerObj;
    HDLmWebpageImprover.storeImprovements(outerObj);
    stateObj['improvedHtml'] = improvedHtml;
    stateObj['savedOriginalHtml'] = originalHtml;
    /* The third tab is only created after the improved webpage has
       been returned */
    let displayHtml = HDLmWebpageImprover.addHighlightCode(improvedHtml, outerObj['Improvements']);
    HDLmWebpageImprover.openImprovedTab(displayHtml);
    stateObj['improving'] = false;
    HDLmWebpageImprover.renderUi();
    if (stateObj['createRule'] == true) {
      try {
        HDLmHtml.storeWebpageRule({ 'urlStr': urlStr, 'webpageStr': improvedHtml });
      }
      catch (errorObj) {
        console.error(errorObj);
        HDLmWebpageImprover.displayErrorMessage('The rule could not be created: ' + errorObj.message);
      }
    }
  }
  /* Insert some text just before the end of the head section ('</head>'). If
     the HTML has no end of head, the text is added to the end of the 
     HTML. The modified HTML is returned to the caller. */
  static insertAtHeadEnd(htmlStr, insertStr) {
    let headEndMatch = htmlStr.match(/<\/head\s*>/i);
    if (headEndMatch == null)
      return htmlStr + insertStr;
    return htmlStr.substring(0, headEndMatch.index) + insertStr + htmlStr.substring(headEndMatch.index);
  }
  /* Provide the main routine */
  static main() {
    /* This routine may have been invoked to improve a webpage or it may
       have been invoked for some other reason. Check if the program 
       should run. */
    let windowLocationPathName = window.location.pathname;
    if (HDLmWebpageImprover.shouldProgramRun(windowLocationPathName) == false)
      return;
    let stage = HDLmWebpageImproverStageTypes.getConfigs;
    HDLmWebpageImprover.nextStage(stage, null);
    return;
  }
  /* Merge the improvements in the source outer object into the target
     outer object. The target outer object may be null. Each improvement 
     is added using the possiblyAddImprovement routine. A new improvement
     keeps the 'Wanted' value that it had in the source. The merged 
     outer object is returned to the caller. */
  static mergeImprovements(targetObj, sourceObj) {
    for (let improvementObj of sourceObj['Improvements']) {
      if (improvementObj == null)
        continue;
      let countBefore = HDLmImprovements.countImprovements(targetObj);
      targetObj = HDLmImprovements.possiblyAddImprovement(targetObj,
                                                          improvementObj['Why'],
                                                          improvementObj['What'],
                                                          improvementObj['Hash']);
      let improvementsArray = targetObj['Improvements'];
      if (HDLmImprovements.countImprovements(targetObj) > countBefore &&
          typeof(improvementObj['Wanted']) == 'boolean')
        improvementsArray[improvementsArray.length - 1]['Wanted'] = improvementObj['Wanted'];
    }
    return targetObj;
  }
  /* This function runs the next stage of webpage improver processing.
     The next stage is determined by many things, not the least of
     which is whether the prior stage worked or not. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    /* Loop handling the next stage of processing */
    while (nextStageLoop) {
      /* Check if we are running under VsCode or not. If we are running
         under VsCode, show what stage is running. */
      if (HDLmUtility.isVscode()) 
        console.log(`In HDLmWebpageImprover.nextStage while loop ${stage}`);
      /* Switch on the current stage */
      switch (stage) {
        /* Get the configs */
        case HDLmWebpageImproverStageTypes.getConfigs: {
          /* Get a Promise that will resolve to the configuration settings text.
             The configuration settings are expected to be in JSON format. */
          let configsObj = await HDLmConfig.getConfigs();
          /* Add all of the configuration setting to an object in the
             HDLmConfig module. */
          HDLmConfig.addConfigs(configsObj);
          /* Set either production mode on or off depending on what domain
             name was used to launch this code. Note that under the debugger, 
             the window location host name is an empty string. */
          let localMode;
          let windowLocationHostName = window.location.hostname;
          if (windowLocationHostName != null      && 
              windowLocationHostName != undefined && 
              windowLocationHostName.indexOf('t') > 0) 
            localMode = false;
          else 
            localMode = true;
          HDLmUtility.setProdMode(localMode);
          stage = HDLmWebpageImproverStageTypes.setTitle;
          break;
        }
        /* The overall page title is not set. The header is cleared. */
        case HDLmWebpageImproverStageTypes.setTitle: {
          HDLmUtility.setHeader('');
          stage = HDLmWebpageImproverStageTypes.checkServerStatus;
          break;
        }
        /* Check if the server is reachable before doing any
           additional startup work */
        case HDLmWebpageImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebpageImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebpageImprover.displayErrorMessage(errorText);
            /* Stop stage processing if the server cannot be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebpageImproverStageTypes.showWebpageUi;
          break;
        }
        /* Handle the initial web page UI case */
        case HDLmWebpageImproverStageTypes.showWebpageUi: {
          /* Get where the React elements are to be placed */
          HDLmWebpageImprover.reactRoot = HDLmReactFive.getRootContainer('leftAndRightPage');
          HDLmWebpageImprover.renderUi();
          /* Force the first tab to have focus */
          window.focus();
          stage = HDLmWebpageImproverStageTypes.visibilityChange;
          break;
        }
        /* Watch for the user changing the visibility of the browser. The
           stage processing continues with the before unload stage. */
        case HDLmWebpageImproverStageTypes.visibilityChange: {
          /* Add an event listener to the window object. The event
             listener is used to detect when the user changes the
             visibility of the browser. */
          HDLmWebpageImprover.visibilityChangeAdd();
          let visibilityChangePromise = new Promise(function (resolve, reject) {
            /* Save a reference to the resolve function */
            HDLmWebpageImprover.visibilityChangeResolveFunction = resolve;
          });
          /* Wait for a visibility change event */
          visibilityChangePromise.then(function(responseText) {
            if (HDLmUtility.isVscode())
              console.log(responseText);
          },
          function(error) {
            HDLmUtility.setErrorText('Visibility change (the promise) was rejected');
          });
          stage = HDLmWebpageImproverStageTypes.beforeUnload;
          break;
        }
        /* Wait for the user to close the browser. This may happen 
           quite soon or it may take a while. */
        case HDLmWebpageImproverStageTypes.beforeUnload: {
          /* Add an event listener to the window object. The event
             listener is used to detect when the user closes the
             browser. */
          HDLmWebpageImprover.beforeUnloadAdd();
          let beforeUnloadPromise = new Promise(function (resolve, reject) {
            /* Save a reference to the resolve function */
            HDLmWebpageImprover.beforeUnloadResolveFunction = resolve;
          });
          /* Wait for a browser close event */
          beforeUnloadPromise.then(function(responseText) {
            if (HDLmUtility.isVscode())
              console.log(responseText);
          },
          function(error) {
            HDLmUtility.setErrorText('Before unload (the promise) was rejected');
          });
          /* Terminate the next stage loop and terminate the switch */
          nextStageLoop = false;
          break;
        }
        /* An unexpected stage ends stage processing */
        default: {
          nextStageLoop = false;
          break;
        }
      }
    }
  }
  /* Normalize the text entered by the user. If the text does not start
     with a protocol, https:// is added. The text is checked. An object
     with an error text (empty if the URL is valid) and the URL is 
     returned to the caller. */
  static normalizeUrl(enteredText) {
    let urlStr = enteredText.trim();
    if (urlStr == '')
      return { 'errorText': 'Please enter the URL of the webpage to improve', 'urlStr': '' };
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(urlStr) == false)
      urlStr = 'https://' + urlStr;
    let errorText = HDLmWebpageImprover.checkUrlValid(urlStr);
    if (errorText != '')
      errorText = 'The URL (' + urlStr + ') is not valid: ' + errorText;
    return { 'errorText': errorText, 'urlStr': urlStr };
  }
  /* Show the improved webpage in a new tab. The improved HTML is
     written directly to the new tab. The new tab is returned to 
     the caller (or null if the new tab could not be created). */
  static openImprovedTab(displayHtml) {
    let thirdTab = window.open('', '_blank');
    if (thirdTab == null) {
      HDLmWebpageImprover.displayErrorMessage('The improved webpage could not be shown in a new browser tab. Allow popups for this site.');
      return null;
    }
    thirdTab.document.open();
    thirdTab.document.write(displayHtml);
    thirdTab.document.close();
    HDLmWebpageImprover.thirdTab = thirdTab;
    return thirdTab;
  }
  /* Show the original webpage (using the URL) in a second tab. The tab
     is reused if it is still open. The opener is cleared so that the
     original webpage can not control this tab. */
  static openOriginalTab(urlStr) {
    let secondTab = HDLmWebpageImprover.secondTab;
    if (secondTab == null || secondTab.closed) {
      secondTab = window.open('', '_blank');
      if (secondTab != null)
        secondTab.opener = null;
    }
    if (secondTab == null) {
      HDLmWebpageImprover.displayErrorMessage('The original webpage could not be shown in a new browser tab. Allow popups for this site.');
      return;
    }
    secondTab.location.href = urlStr;
    HDLmWebpageImprover.secondTab = secondTab;
  }
  /* This routine renders the React elements for the first tab. The 
     elements are built from the current state. The routine is called 
     each time the state changes. */
  static renderUi() {
    let stateObj = HDLmWebpageImprover.stateObj;
    let improving = stateObj['improving'];
    let headingElement = HDLmReactFive.buildTextElement('h2', null, headingWpiWIV1['pageText']);
    let urlElement = HDLmReactFive.buildInputWLabel('urlInput',
                                                    headingWpiWIV1['urlPrompt'],
                                                    HDLmWebpageImprover.handleUrlChange,
                                                    HDLmWebpageImprover.handleUrlKeyDown,
                                                    helpTextWpiWIV1['url'],
                                                    true);
    let suggestionElement = HDLmReactFive.buildTextAreaWLabel('suggestionInput',
                                                              headingWpiWIV1['suggestionPrompt'],
                                                              headingWpiWIV1['suggestionPlaceholder'],
                                                              HDLmWebpageImprover.handleSuggestionChange,
                                                              6,
                                                              60,
                                                              helpTextWpiWIV1['suggestion']);
    let checkboxElement = HDLmReactFive.buildCheckboxWLabel('createRuleInput',
                                                            headingWpiWIV1['createRulePrompt'],
                                                            stateObj['createRule'],
                                                            HDLmWebpageImprover.handleCreateRuleChange,
                                                            helpTextWpiWIV1['createRule']);
    let improveElement = HDLmReactFive.buildButtonElement('improveButton',
                                                          headingWpiWIV1['improveButton'],
                                                          HDLmWebpageImprover.handleImproveClick,
                                                          HDLmWebpageImprover.improveEnabled() == false,
                                                          helpTextWpiWIV1['improve']);
    let saveHtmlElement = HDLmReactFive.buildButtonElement('saveHtmlButton',
                                                           headingWpiWIV1['saveHtmlButton'],
                                                           HDLmWebpageImprover.handleSaveHtmlClick,
                                                           stateObj['improvedHtml'] == null || improving,
                                                           helpTextWpiWIV1['saveHtml']);
    let saveImprovementsElement = HDLmReactFive.buildButtonElement('saveImprovementsButton',
                                                                   headingWpiWIV1['saveImprovementsButton'],
                                                                   HDLmWebpageImprover.handleSaveImprovementsClick,
                                                                   false,
                                                                   helpTextWpiWIV1['saveImprovements']);
    let loadImprovementsElement = HDLmReactFive.buildButtonElement('loadImprovementsButton',
                                                                   headingWpiWIV1['loadImprovementsButton'],
                                                                   HDLmWebpageImprover.handleLoadClick,
                                                                   false,
                                                                   helpTextWpiWIV1['loadImprovements']);
    let buttonsElement = HDLmReactFive.buildButtonsRowElement([improveElement,
                                                               saveHtmlElement,
                                                               saveImprovementsElement,
                                                               loadImprovementsElement]);
    /* The spinner is only shown while waiting for the improved webpage */
    let spinnerElement = improving ? HDLmReactFive.buildSpinnerElement() : null;
    let handlersObj = {
      'click': HDLmWebpageImprover.handleImprovementClick,
      'delete': HDLmWebpageImprover.deleteImprovementAt,
      'keyDown': HDLmWebpageImprover.handleRowKeyDown,
      'wantedNot': function(index, improvementObj) {
        HDLmWebpageImprover.handleWantedChange(index, improvementObj, false);
      },
      'wantedYes': function(index, improvementObj) {
        HDLmWebpageImprover.handleWantedChange(index, improvementObj, true);
      }
    };
    let outerObj = stateObj['improvementsObj'];
    let improvementsArray = (outerObj == null) ? null : outerObj['Improvements'];
    let improvementsElement = HDLmReactFive.buildImprovementsElement(improvementsArray,
                                                                     headingWpiWIV1,
                                                                     handlersObj);
    let tempFragment = HDLmReactFive.putElementsInFragment([headingElement,
                                                            urlElement,
                                                            suggestionElement,
                                                            checkboxElement,
                                                            buttonsElement,
                                                            spinnerElement,
                                                            improvementsElement]);
    HDLmReactFive.renderReact(HDLmWebpageImprover.reactRoot, tempFragment);
  }
  /* Send a message to the improved webpage (the third tab). The message 
     is the improvement hash code (with the HDLmClass prefix), a blank,
     and the action ('hilite' or 'normal'). */
  static sendHiliteMessage(hashStr, actionStr) {
    let thirdTab = HDLmWebpageImprover.thirdTab;
    if (thirdTab == null || thirdTab.closed)
      return;
    thirdTab.postMessage(hashStr + ' ' + actionStr, '*');
  }
  /* Determine if this program should run. The path name from the window 
     location is passed by the caller. This routine returns true if the 
     program should run and false if it should not. */
  static shouldProgramRun(windowLocationPathName) {
    let pathNameLower = windowLocationPathName.toLowerCase();
    if (pathNameLower.endsWith('index.html'))
      return true;
    if (pathNameLower.includes('/webpageimprover') ||
        pathNameLower.includes('/revenueimprover'))
      return true;
    return false;
  }
  /* Store the improvements in browser storage. The key is built from 
     the modified website URL. Nothing is stored until a URL is known. */
  static storeImprovements(outerObj) {
    let storageSuffix = HDLmWebpageImprover.stateObj['storageSuffix'];
    if (storageSuffix == null)
      return;
    HDLmImprovements.putImprovements(outerObj, storageSuffix);
  }
  /* This routine is called when the user presses the enter key in the URL 
     input area. The URL is checked and the original webpage is obtained. 
     The original webpage is then shown in a second tab. The improvements 
     for the URL are obtained from browser storage. If the URL is not valid 
     or the webpage can not be obtained, the user is told. */
  static async urlEnter(inputElement) {
    let stateObj = HDLmWebpageImprover.stateObj;
    if (stateObj['urlBusy'] == true || stateObj['improving'] == true)
      return;
    let normalResult = HDLmWebpageImprover.normalizeUrl(inputElement.value);
    if (normalResult['errorText'] != '') {
      HDLmWebpageImprover.displayErrorMessage(normalResult['errorText']);
      return;
    }
    let urlStr = normalResult['urlStr'];
    inputElement.value = urlStr;
    stateObj['urlText'] = urlStr;
    stateObj['urlBusy'] = true;
    HDLmWebpageImprover.renderUi();
    let originalHtml;
    try {
      originalHtml = await HDLmWebpageImprover.fetchOriginalHtml(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      stateObj['urlBusy'] = false;
      HDLmWebpageImprover.renderUi();
      HDLmWebpageImprover.displayErrorMessage('The webpage could not be obtained from ' + urlStr + ': ' + errorObj.message);
      return;
    }
    /* Improvements loaded before a URL was known belong to the first URL */
    let storageSuffix = HDLmWebpageImprover.getModifiedWebsiteUrl(urlStr);
    let improvementsObj = HDLmImprovements.getImprovements(storageSuffix);
    let mergedFlag = false;
    if (stateObj['storageSuffix'] == null && 
        HDLmImprovements.countImprovements(stateObj['improvementsObj']) > 0) {
      improvementsObj = HDLmWebpageImprover.mergeImprovements(improvementsObj, stateObj['improvementsObj']);
      mergedFlag = true;
    }
    stateObj['storageSuffix'] = storageSuffix;
    stateObj['improvementsObj'] = improvementsObj;
    if (mergedFlag == true)
      HDLmWebpageImprover.storeImprovements(improvementsObj);
    stateObj['improvedHtml'] = null;
    stateObj['originalHtml'] = originalHtml;
    stateObj['savedOriginalHtml'] = null;
    stateObj['urlStr'] = urlStr;
    stateObj['urlValidatedText'] = urlStr;
    stateObj['urlBusy'] = false;
    /* The second tab is created as soon as the original webpage is obtained */
    HDLmWebpageImprover.openOriginalTab(urlStr);
    HDLmWebpageImprover.renderUi();
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     changes the visibility of the browser. */
  static visibilityChangeAdd() {
    window.addEventListener('visibilitychange', (event) => {
      HDLmWebpageImprover.visibilityChangeDone(event);
    });
  }
  /* This routine is called when the user changes the visibility
     of the browser. The routine is used to resolve the promise that
     was created before the user changed the visibility of the browser. */
  static visibilityChangeDone(event) {
    /* Count the number of times the user makes the browser hidden */
    if (document.visibilityState == 'hidden')
      HDLmWebpageImprover.visibilityChangeHiddenCount++;
    /* Count the number of times the user makes the browser visible */
    if (document.visibilityState == 'visible')
      HDLmWebpageImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden'      &&
        HDLmWebpageImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebpageImprover.visibilityChangeHiddenCount > HDLmWebpageImprover.visibilityChangeVisibleCount &&
        HDLmWebpageImprover.visibilityChangeResolveFunction != null)
      HDLmWebpageImprover.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
/* The function that resolves the before unload promise */
HDLmWebpageImprover.beforeUnloadResolveFunction = null;
/* The timers that return an improvement to normal. There is one timer
   for each improvement hash. */
HDLmWebpageImprover.hiliteTimers = {};
/* The React root for the first tab */
HDLmWebpageImprover.reactRoot = null;
/* The second tab shows the original webpage */
HDLmWebpageImprover.secondTab = null;
/* The state of the webpage improver. The state is used to build the React
   elements each time the elements are rendered. */
HDLmWebpageImprover.stateObj = {
  'createRule': false,
  'improvedHtml': null,
  'improvementsObj': null,
  'improving': false,
  'originalHtml': null,
  'savedOriginalHtml': null,
  'storageSuffix': null,
  'suggestionText': '',
  'urlBusy': false,
  'urlStr': null,
  'urlText': '',
  'urlValidatedText': null
};
/* The third tab shows the improved webpage */
HDLmWebpageImprover.thirdTab = null;
/* The counts and function used to handle visibility changes */
HDLmWebpageImprover.visibilityChangeHiddenCount = 0;
HDLmWebpageImprover.visibilityChangeResolveFunction = null;
HDLmWebpageImprover.visibilityChangeVisibleCount = 0;
