(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/scheduler/cjs/scheduler.production.js
  var require_scheduler_production = __commonJS({
    "node_modules/scheduler/cjs/scheduler.production.js"(exports) {
      "use strict";
      function push2(heap, node) {
        var index = heap.length;
        heap.push(node);
        a: for (; 0 < index; ) {
          var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
          if (0 < compare(parent, node))
            heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
          else break a;
        }
      }
      function peek(heap) {
        return 0 === heap.length ? null : heap[0];
      }
      function pop(heap) {
        if (0 === heap.length) return null;
        var first = heap[0], last = heap.pop();
        if (last !== first) {
          heap[0] = last;
          a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength; ) {
            var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
            if (0 > compare(left, last))
              rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
            else if (rightIndex < length && 0 > compare(right, last))
              heap[index] = right, heap[rightIndex] = last, index = rightIndex;
            else break a;
          }
        }
        return first;
      }
      function compare(a, b) {
        var diff = a.sortIndex - b.sortIndex;
        return 0 !== diff ? diff : a.id - b.id;
      }
      exports.unstable_now = void 0;
      if ("object" === typeof performance && "function" === typeof performance.now) {
        localPerformance = performance;
        exports.unstable_now = function() {
          return localPerformance.now();
        };
      } else {
        localDate = Date, initialTime = localDate.now();
        exports.unstable_now = function() {
          return localDate.now() - initialTime;
        };
      }
      var localPerformance;
      var localDate;
      var initialTime;
      var taskQueue = [];
      var timerQueue = [];
      var taskIdCounter = 1;
      var currentTask = null;
      var currentPriorityLevel = 3;
      var isPerformingWork = false;
      var isHostCallbackScheduled = false;
      var isHostTimeoutScheduled = false;
      var needsPaint = false;
      var localSetTimeout = "function" === typeof setTimeout ? setTimeout : null;
      var localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null;
      var localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
      function advanceTimers(currentTime) {
        for (var timer = peek(timerQueue); null !== timer; ) {
          if (null === timer.callback) pop(timerQueue);
          else if (timer.startTime <= currentTime)
            pop(timerQueue), timer.sortIndex = timer.expirationTime, push2(taskQueue, timer);
          else break;
          timer = peek(timerQueue);
        }
      }
      function handleTimeout(currentTime) {
        isHostTimeoutScheduled = false;
        advanceTimers(currentTime);
        if (!isHostCallbackScheduled)
          if (null !== peek(taskQueue))
            isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline());
          else {
            var firstTimer = peek(timerQueue);
            null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
          }
      }
      var isMessageLoopRunning = false;
      var taskTimeoutID = -1;
      var frameInterval = 5;
      var startTime = -1;
      function shouldYieldToHost() {
        return needsPaint ? true : exports.unstable_now() - startTime < frameInterval ? false : true;
      }
      function performWorkUntilDeadline() {
        needsPaint = false;
        if (isMessageLoopRunning) {
          var currentTime = exports.unstable_now();
          startTime = currentTime;
          var hasMoreWork = true;
          try {
            a: {
              isHostCallbackScheduled = false;
              isHostTimeoutScheduled && (isHostTimeoutScheduled = false, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
              isPerformingWork = true;
              var previousPriorityLevel = currentPriorityLevel;
              try {
                b: {
                  advanceTimers(currentTime);
                  for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost()); ) {
                    var callback = currentTask.callback;
                    if ("function" === typeof callback) {
                      currentTask.callback = null;
                      currentPriorityLevel = currentTask.priorityLevel;
                      var continuationCallback = callback(
                        currentTask.expirationTime <= currentTime
                      );
                      currentTime = exports.unstable_now();
                      if ("function" === typeof continuationCallback) {
                        currentTask.callback = continuationCallback;
                        advanceTimers(currentTime);
                        hasMoreWork = true;
                        break b;
                      }
                      currentTask === peek(taskQueue) && pop(taskQueue);
                      advanceTimers(currentTime);
                    } else pop(taskQueue);
                    currentTask = peek(taskQueue);
                  }
                  if (null !== currentTask) hasMoreWork = true;
                  else {
                    var firstTimer = peek(timerQueue);
                    null !== firstTimer && requestHostTimeout(
                      handleTimeout,
                      firstTimer.startTime - currentTime
                    );
                    hasMoreWork = false;
                  }
                }
                break a;
              } finally {
                currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = false;
              }
              hasMoreWork = void 0;
            }
          } finally {
            hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = false;
          }
        }
      }
      var schedulePerformWorkUntilDeadline;
      if ("function" === typeof localSetImmediate)
        schedulePerformWorkUntilDeadline = function() {
          localSetImmediate(performWorkUntilDeadline);
        };
      else if ("undefined" !== typeof MessageChannel) {
        channel = new MessageChannel(), port = channel.port2;
        channel.port1.onmessage = performWorkUntilDeadline;
        schedulePerformWorkUntilDeadline = function() {
          port.postMessage(null);
        };
      } else
        schedulePerformWorkUntilDeadline = function() {
          localSetTimeout(performWorkUntilDeadline, 0);
        };
      var channel;
      var port;
      function requestHostTimeout(callback, ms) {
        taskTimeoutID = localSetTimeout(function() {
          callback(exports.unstable_now());
        }, ms);
      }
      exports.unstable_IdlePriority = 5;
      exports.unstable_ImmediatePriority = 1;
      exports.unstable_LowPriority = 4;
      exports.unstable_NormalPriority = 3;
      exports.unstable_Profiling = null;
      exports.unstable_UserBlockingPriority = 2;
      exports.unstable_cancelCallback = function(task) {
        task.callback = null;
      };
      exports.unstable_forceFrameRate = function(fps) {
        0 > fps || 125 < fps ? console.error(
          "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
        ) : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
      };
      exports.unstable_getCurrentPriorityLevel = function() {
        return currentPriorityLevel;
      };
      exports.unstable_next = function(eventHandler) {
        switch (currentPriorityLevel) {
          case 1:
          case 2:
          case 3:
            var priorityLevel = 3;
            break;
          default:
            priorityLevel = currentPriorityLevel;
        }
        var previousPriorityLevel = currentPriorityLevel;
        currentPriorityLevel = priorityLevel;
        try {
          return eventHandler();
        } finally {
          currentPriorityLevel = previousPriorityLevel;
        }
      };
      exports.unstable_requestPaint = function() {
        needsPaint = true;
      };
      exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
        switch (priorityLevel) {
          case 1:
          case 2:
          case 3:
          case 4:
          case 5:
            break;
          default:
            priorityLevel = 3;
        }
        var previousPriorityLevel = currentPriorityLevel;
        currentPriorityLevel = priorityLevel;
        try {
          return eventHandler();
        } finally {
          currentPriorityLevel = previousPriorityLevel;
        }
      };
      exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
        var currentTime = exports.unstable_now();
        "object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
        switch (priorityLevel) {
          case 1:
            var timeout = -1;
            break;
          case 2:
            timeout = 250;
            break;
          case 5:
            timeout = 1073741823;
            break;
          case 4:
            timeout = 1e4;
            break;
          default:
            timeout = 5e3;
        }
        timeout = options + timeout;
        priorityLevel = {
          id: taskIdCounter++,
          callback,
          priorityLevel,
          startTime: options,
          expirationTime: timeout,
          sortIndex: -1
        };
        options > currentTime ? (priorityLevel.sortIndex = options, push2(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = true, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push2(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline())));
        return priorityLevel;
      };
      exports.unstable_shouldYield = shouldYieldToHost;
      exports.unstable_wrapCallback = function(callback) {
        var parentPriorityLevel = currentPriorityLevel;
        return function() {
          var previousPriorityLevel = currentPriorityLevel;
          currentPriorityLevel = parentPriorityLevel;
          try {
            return callback.apply(this, arguments);
          } finally {
            currentPriorityLevel = previousPriorityLevel;
          }
        };
      };
    }
  });

  // node_modules/scheduler/index.js
  var require_scheduler = __commonJS({
    "node_modules/scheduler/index.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_scheduler_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/react/cjs/react.production.js
  var require_react_production = __commonJS({
    "node_modules/react/cjs/react.production.js"(exports) {
      "use strict";
      var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
      var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
      var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
      var REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode");
      var REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
      var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer");
      var REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context");
      var REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref");
      var REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense");
      var REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo");
      var REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
      var REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity");
      var REACT_VIEW_TRANSITION_TYPE = /* @__PURE__ */ Symbol.for("react.view_transition");
      var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      var ReactNoopUpdateQueue = {
        isMounted: function() {
          return false;
        },
        enqueueForceUpdate: function() {
        },
        enqueueReplaceState: function() {
        },
        enqueueSetState: function() {
        }
      };
      var assign = Object.assign;
      var emptyObject = {};
      function Component(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      Component.prototype.isReactComponent = {};
      Component.prototype.setState = function(partialState, callback) {
        if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables."
          );
        this.updater.enqueueSetState(this, partialState, callback, "setState");
      };
      Component.prototype.forceUpdate = function(callback) {
        this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
      };
      function ComponentDummy() {
      }
      ComponentDummy.prototype = Component.prototype;
      function PureComponent(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
      pureComponentPrototype.constructor = PureComponent;
      assign(pureComponentPrototype, Component.prototype);
      pureComponentPrototype.isPureReactComponent = true;
      var isArrayImpl = Array.isArray;
      function noop() {
      }
      var ReactSharedInternals = { H: null, A: null, T: null, S: null };
      var hasOwnProperty = Object.prototype.hasOwnProperty;
      function ReactElement(type, key, props) {
        var refProp = props.ref;
        return {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          ref: void 0 !== refProp ? refProp : null,
          props
        };
      }
      function cloneAndReplaceKey(oldElement, newKey) {
        return ReactElement(oldElement.type, newKey, oldElement.props);
      }
      function isValidElement(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
      }
      function escape(key) {
        var escaperLookup = { "=": "=0", ":": "=2" };
        return "$" + key.replace(/[=:]/g, function(match) {
          return escaperLookup[match];
        });
      }
      var userProvidedKeyEscapeRegex = /\/+/g;
      function getElementKey(element, index) {
        return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
      }
      function resolveThenable(thenable) {
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
          default:
            switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
              function(fulfilledValue) {
                "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
              },
              function(error) {
                "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            )), thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenable.reason;
            }
        }
        throw thenable;
      }
      function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
        var type = typeof children;
        if ("undefined" === type || "boolean" === type) children = null;
        var invokeCallback = false;
        if (null === children) invokeCallback = true;
        else
          switch (type) {
            case "bigint":
            case "string":
            case "number":
              invokeCallback = true;
              break;
            case "object":
              switch (children.$$typeof) {
                case REACT_ELEMENT_TYPE:
                case REACT_PORTAL_TYPE:
                  invokeCallback = true;
                  break;
                case REACT_LAZY_TYPE:
                  return invokeCallback = children._init, mapIntoArray(
                    invokeCallback(children._payload),
                    array,
                    escapedPrefix,
                    nameSoFar,
                    callback
                  );
              }
          }
        if (invokeCallback)
          return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
            return c;
          })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
            callback,
            escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
              userProvidedKeyEscapeRegex,
              "$&/"
            ) + "/") + invokeCallback
          )), array.push(callback)), 1;
        invokeCallback = 0;
        var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
        if (isArrayImpl(children))
          for (var i = 0; i < children.length; i++)
            nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if (i = getIteratorFn(children), "function" === typeof i)
          for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
            nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if ("object" === type) {
          if ("function" === typeof children.then)
            return mapIntoArray(
              resolveThenable(children),
              array,
              escapedPrefix,
              nameSoFar,
              callback
            );
          array = String(children);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        return invokeCallback;
      }
      function mapChildren(children, func, context) {
        if (null == children) return children;
        var result = [], count = 0;
        mapIntoArray(children, result, "", "", function(child) {
          return func.call(context, child, count++);
        });
        return result;
      }
      function lazyInitializer(payload) {
        if (-1 === payload._status) {
          var ctor = payload._result, thenable = ctor();
          thenable.then(
            function(moduleObject) {
              if (0 === payload._status || -1 === payload._status)
                payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
            },
            function(error) {
              if (0 === payload._status || -1 === payload._status)
                payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          );
          -1 === payload._status && (payload._status = 0, payload._result = thenable);
        }
        if (1 === payload._status) return payload._result.default;
        throw payload._result;
      }
      var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      };
      function startTransition(scope) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = null !== prevTransition ? prevTransition.types : null;
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
        } catch (error) {
          reportGlobalError(error);
        } finally {
          null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      }
      function addTransitionType(type) {
        var transition2 = ReactSharedInternals.T;
        if (null !== transition2) {
          var transitionTypes = transition2.types;
          null === transitionTypes ? transition2.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
        } else startTransition(addTransitionType.bind(null, type));
      }
      var Children = {
        map: mapChildren,
        forEach: function(children, forEachFunc, forEachContext) {
          mapChildren(
            children,
            function() {
              forEachFunc.apply(this, arguments);
            },
            forEachContext
          );
        },
        count: function(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        },
        toArray: function(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        },
        only: function(children) {
          if (!isValidElement(children))
            throw Error(
              "React.Children.only expected to receive a single React element child."
            );
          return children;
        }
      };
      exports.Activity = REACT_ACTIVITY_TYPE;
      exports.Children = Children;
      exports.Component = Component;
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.Profiler = REACT_PROFILER_TYPE;
      exports.PureComponent = PureComponent;
      exports.StrictMode = REACT_STRICT_MODE_TYPE;
      exports.Suspense = REACT_SUSPENSE_TYPE;
      exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
      exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
      exports.__COMPILER_RUNTIME = {
        __proto__: null,
        c: function(size) {
          return ReactSharedInternals.H.useMemoCache(size);
        }
      };
      exports.addTransitionType = addTransitionType;
      exports.cache = function(fn) {
        return function() {
          return fn.apply(null, arguments);
        };
      };
      exports.cacheSignal = function() {
        return null;
      };
      exports.cloneElement = function(element, config, children) {
        if (null === element || void 0 === element)
          throw Error(
            "The argument must be a React element, but you passed " + element + "."
          );
        var props = assign({}, element.props), key = element.key;
        if (null != config)
          for (propName in void 0 !== config.key && (key = "" + config.key), config)
            !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
        var propName = arguments.length - 2;
        if (1 === propName) props.children = children;
        else if (1 < propName) {
          for (var childArray = Array(propName), i = 0; i < propName; i++)
            childArray[i] = arguments[i + 2];
          props.children = childArray;
        }
        return ReactElement(element.type, key, props);
      };
      exports.createContext = function(defaultValue) {
        defaultValue = {
          $$typeof: REACT_CONTEXT_TYPE,
          _currentValue: defaultValue,
          _currentValue2: defaultValue,
          _threadCount: 0,
          Provider: null,
          Consumer: null
        };
        defaultValue.Provider = defaultValue;
        defaultValue.Consumer = {
          $$typeof: REACT_CONSUMER_TYPE,
          _context: defaultValue
        };
        return defaultValue;
      };
      exports.createElement = function(type, config, children) {
        var propName, props = {}, key = null;
        if (null != config)
          for (propName in void 0 !== config.key && (key = "" + config.key), config)
            hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
        var childrenLength = arguments.length - 2;
        if (1 === childrenLength) props.children = children;
        else if (1 < childrenLength) {
          for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
            childArray[i] = arguments[i + 2];
          props.children = childArray;
        }
        if (type && type.defaultProps)
          for (propName in childrenLength = type.defaultProps, childrenLength)
            void 0 === props[propName] && (props[propName] = childrenLength[propName]);
        return ReactElement(type, key, props);
      };
      exports.createRef = function() {
        return { current: null };
      };
      exports.forwardRef = function(render) {
        return { $$typeof: REACT_FORWARD_REF_TYPE, render };
      };
      exports.isValidElement = isValidElement;
      exports.lazy = function(ctor) {
        return {
          $$typeof: REACT_LAZY_TYPE,
          _payload: { _status: -1, _result: ctor },
          _init: lazyInitializer
        };
      };
      exports.memo = function(type, compare) {
        return {
          $$typeof: REACT_MEMO_TYPE,
          type,
          compare: void 0 === compare ? null : compare
        };
      };
      exports.startTransition = startTransition;
      exports.unstable_useCacheRefresh = function() {
        return ReactSharedInternals.H.useCacheRefresh();
      };
      exports.use = function(usable) {
        return ReactSharedInternals.H.use(usable);
      };
      exports.useActionState = function(action, initialState, permalink) {
        return ReactSharedInternals.H.useActionState(action, initialState, permalink);
      };
      exports.useCallback = function(callback, deps) {
        return ReactSharedInternals.H.useCallback(callback, deps);
      };
      exports.useContext = function(Context) {
        return ReactSharedInternals.H.useContext(Context);
      };
      exports.useDebugValue = function() {
      };
      exports.useDeferredValue = function(value, initialValue) {
        return ReactSharedInternals.H.useDeferredValue(value, initialValue);
      };
      exports.useEffect = function(create, deps) {
        return ReactSharedInternals.H.useEffect(create, deps);
      };
      exports.useEffectEvent = function(callback) {
        return ReactSharedInternals.H.useEffectEvent(callback);
      };
      exports.useId = function() {
        return ReactSharedInternals.H.useId();
      };
      exports.useImperativeHandle = function(ref, create, deps) {
        return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
      };
      exports.useInsertionEffect = function(create, deps) {
        return ReactSharedInternals.H.useInsertionEffect(create, deps);
      };
      exports.useLayoutEffect = function(create, deps) {
        return ReactSharedInternals.H.useLayoutEffect(create, deps);
      };
      exports.useMemo = function(create, deps) {
        return ReactSharedInternals.H.useMemo(create, deps);
      };
      exports.useOptimistic = function(passthrough, reducer) {
        return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
      };
      exports.useReducer = function(reducer, initialArg, init) {
        return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
      };
      exports.useRef = function(initialValue) {
        return ReactSharedInternals.H.useRef(initialValue);
      };
      exports.useState = function(initialState) {
        return ReactSharedInternals.H.useState(initialState);
      };
      exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
        return ReactSharedInternals.H.useSyncExternalStore(
          subscribe,
          getSnapshot,
          getServerSnapshot
        );
      };
      exports.useTransition = function() {
        return ReactSharedInternals.H.useTransition();
      };
      exports.version = "19.3.1";
    }
  });

  // node_modules/react/index.js
  var require_react = __commonJS({
    "node_modules/react/index.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_react_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/react-dom/cjs/react-dom.production.js
  var require_react_dom_production = __commonJS({
    "node_modules/react-dom/cjs/react-dom.production.js"(exports) {
      "use strict";
      var React4 = require_react();
      function formatProdErrorMessage(code) {
        var url = "https://react.dev/errors/" + code;
        if (1 < arguments.length) {
          url += "?args[]=" + encodeURIComponent(arguments[1]);
          for (var i = 2; i < arguments.length; i++)
            url += "&args[]=" + encodeURIComponent(arguments[i]);
        }
        return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
      }
      function noop() {
      }
      var Internals = {
        d: {
          f: noop,
          r: function() {
            throw Error(formatProdErrorMessage(522));
          },
          D: noop,
          C: noop,
          L: noop,
          m: noop,
          X: noop,
          S: noop,
          M: noop
        },
        p: 0,
        findDOMNode: null
      };
      var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
      var REACT_RECOVERABLE_TYPE = /* @__PURE__ */ Symbol.for("react.recoverable");
      var REACT_OPTIMISTIC_KEY = /* @__PURE__ */ Symbol.for("react.optimistic_key");
      function createPortal$1(children, containerInfo, implementation) {
        var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
        return {
          $$typeof: REACT_PORTAL_TYPE,
          key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
          children,
          containerInfo,
          implementation
        };
      }
      var ReactSharedInternals = React4.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
      function getCrossOriginStringAs(as, input) {
        if ("font" === as) return "";
        if ("string" === typeof input)
          return "use-credentials" === input ? input : "";
      }
      exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
      exports.browser = function(reason) {
        return { $$typeof: REACT_RECOVERABLE_TYPE, _reason: reason };
      };
      exports.createPortal = function(children, container) {
        var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
        if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType)
          throw Error(formatProdErrorMessage(299));
        return createPortal$1(children, container, null, key);
      };
      exports.flushSync = function(fn) {
        var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
        try {
          if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
        } finally {
          ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
        }
      };
      exports.preconnect = function(href, options) {
        "string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
      };
      exports.prefetchDNS = function(href) {
        "string" === typeof href && Internals.d.D(href);
      };
      exports.preinit = function(href, options) {
        if ("string" === typeof href && options && "string" === typeof options.as) {
          var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
          "style" === as ? Internals.d.S(
            href,
            "string" === typeof options.precedence ? options.precedence : void 0,
            {
              crossOrigin,
              integrity,
              fetchPriority
            }
          ) : "script" === as && Internals.d.X(href, {
            crossOrigin,
            integrity,
            fetchPriority,
            nonce: "string" === typeof options.nonce ? options.nonce : void 0
          });
        }
      };
      exports.preinitModule = function(href, options) {
        if ("string" === typeof href)
          if ("object" === typeof options && null !== options) {
            if (null == options.as || "script" === options.as) {
              var crossOrigin = getCrossOriginStringAs(
                options.as,
                options.crossOrigin
              );
              Internals.d.M(href, {
                crossOrigin,
                integrity: "string" === typeof options.integrity ? options.integrity : void 0,
                nonce: "string" === typeof options.nonce ? options.nonce : void 0,
                fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
              });
            }
          } else null == options && Internals.d.M(href);
      };
      exports.preload = function(href, options) {
        if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
          var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
          Internals.d.L(href, as, {
            crossOrigin,
            integrity: "string" === typeof options.integrity ? options.integrity : void 0,
            nonce: "string" === typeof options.nonce ? options.nonce : void 0,
            type: "string" === typeof options.type ? options.type : void 0,
            fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
            referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
            imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
            imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
            media: "string" === typeof options.media ? options.media : void 0
          });
        }
      };
      exports.preloadModule = function(href, options) {
        if ("string" === typeof href)
          if (options) {
            var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
            Internals.d.m(href, {
              as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
              crossOrigin,
              integrity: "string" === typeof options.integrity ? options.integrity : void 0,
              nonce: "string" === typeof options.nonce ? options.nonce : void 0,
              fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
            });
          } else Internals.d.m(href);
      };
      exports.requestFormReset = function(form) {
        Internals.d.r(form);
      };
      exports.unstable_batchedUpdates = function(fn, a) {
        return fn(a);
      };
      exports.useFormState = function(action, initialState, permalink) {
        return ReactSharedInternals.H.useFormState(action, initialState, permalink);
      };
      exports.useFormStatus = function() {
        return ReactSharedInternals.H.useHostTransitionStatus();
      };
      exports.version = "19.3.1";
    }
  });

  // node_modules/react-dom/index.js
  var require_react_dom = __commonJS({
    "node_modules/react-dom/index.js"(exports, module) {
      "use strict";
      function checkDCE() {
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
          return;
        }
        if (false) {
          throw new Error("^_^");
        }
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
        } catch (err) {
          console.error(err);
        }
      }
      if (true) {
        checkDCE();
        module.exports = require_react_dom_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/react-dom/cjs/react-dom-client.production.js
  var require_react_dom_client_production = __commonJS({
    "node_modules/react-dom/cjs/react-dom-client.production.js"(exports) {
      "use strict";
      var Scheduler = require_scheduler();
      var React4 = require_react();
      var ReactDOM = require_react_dom();
      function formatProdErrorMessage(code) {
        var url = "https://react.dev/errors/" + code;
        if (1 < arguments.length) {
          url += "?args[]=" + encodeURIComponent(arguments[1]);
          for (var i = 2; i < arguments.length; i++)
            url += "&args[]=" + encodeURIComponent(arguments[i]);
        }
        return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
      }
      function isValidContainer(node) {
        return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
      }
      function getNearestMountedFiber(fiber) {
        for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate; )
          node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
        for (; node.return; ) node = node.return;
        return 3 === node.tag ? fiber : null;
      }
      function getSuspenseInstanceFromFiber(fiber) {
        if (13 === fiber.tag) {
          var suspenseState = fiber.memoizedState;
          null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
          if (null !== suspenseState) return suspenseState.dehydrated;
        }
        return null;
      }
      function getActivityInstanceFromFiber(fiber) {
        if (31 === fiber.tag) {
          var activityState = fiber.memoizedState;
          null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
          if (null !== activityState) return activityState.dehydrated;
        }
        return null;
      }
      function assertIsMounted(fiber) {
        if (getNearestMountedFiber(fiber) !== fiber)
          throw Error(formatProdErrorMessage(188));
      }
      function findCurrentFiberUsingSlowPath(fiber) {
        var alternate = fiber.alternate;
        if (!alternate) {
          alternate = getNearestMountedFiber(fiber);
          if (null === alternate) throw Error(formatProdErrorMessage(188));
          return alternate !== fiber ? null : fiber;
        }
        for (var a = fiber, b = alternate; ; ) {
          var parentA = a.return;
          if (null === parentA) break;
          var parentB = parentA.alternate;
          if (null === parentB) {
            b = parentA.return;
            if (null !== b) {
              a = b;
              continue;
            }
            break;
          }
          if (parentA.child === parentB.child) {
            for (parentB = parentA.child; parentB; ) {
              if (parentB === a) return assertIsMounted(parentA), fiber;
              if (parentB === b) return assertIsMounted(parentA), alternate;
              parentB = parentB.sibling;
            }
            throw Error(formatProdErrorMessage(188));
          }
          if (a.return !== b.return) a = parentA, b = parentB;
          else {
            for (var didFindChild = false, child$0 = parentA.child; child$0; ) {
              if (child$0 === a) {
                didFindChild = true;
                a = parentA;
                b = parentB;
                break;
              }
              if (child$0 === b) {
                didFindChild = true;
                b = parentA;
                a = parentB;
                break;
              }
              child$0 = child$0.sibling;
            }
            if (!didFindChild) {
              for (child$0 = parentB.child; child$0; ) {
                if (child$0 === a) {
                  didFindChild = true;
                  a = parentB;
                  b = parentA;
                  break;
                }
                if (child$0 === b) {
                  didFindChild = true;
                  b = parentB;
                  a = parentA;
                  break;
                }
                child$0 = child$0.sibling;
              }
              if (!didFindChild) throw Error(formatProdErrorMessage(189));
            }
          }
          if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
        }
        if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
        return a.stateNode.current === a ? fiber : alternate;
      }
      function findCurrentHostFiberImpl(node) {
        var tag = node.tag;
        if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
        for (node = node.child; null !== node; ) {
          tag = findCurrentHostFiberImpl(node);
          if (null !== tag) return tag;
          node = node.sibling;
        }
        return null;
      }
      function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
        for (; null !== child; ) {
          if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(
            child.child,
            searchWithinHosts,
            fn,
            a,
            b,
            c
          ))
            return true;
          child = child.sibling;
        }
        return false;
      }
      function getFragmentParentInstanceOrContainerFiber(fiber) {
        for (fiber = fiber.return; null !== fiber; ) {
          if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
          fiber = fiber.return;
        }
        return null;
      }
      function fiberIsPortaledIntoHost(fiber) {
        var foundPortalParent = false;
        for (fiber = fiber.return; null !== fiber; ) {
          4 === fiber.tag && (foundPortalParent = true);
          if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
          fiber = fiber.return;
        }
        return foundPortalParent;
      }
      function getFragmentInstanceOrTextInstanceSiblings(fiber) {
        var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
        if (null === parentHostFiber) return result;
        findFragmentInstanceOrTextInstanceSiblings(
          result,
          fiber,
          parentHostFiber.child,
          { foundSelf: false }
        );
        return result;
      }
      function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
        for (; null !== child; ) {
          if (child === self) state.foundSelf = true;
          else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
            if (state.foundSelf) return result[1] = child, true;
            result[0] = child;
          } else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(
            result,
            self,
            child.child,
            state
          ))
            return true;
          child = child.sibling;
        }
        return false;
      }
      function getInstanceFromHostFiber(fiber) {
        switch (fiber.tag) {
          case 5:
          case 27:
          case 6:
            return fiber.stateNode;
          case 3:
            return fiber.stateNode.containerInfo;
          default:
            throw Error(formatProdErrorMessage(559));
        }
      }
      var searchTarget = null;
      var searchBoundary = null;
      function isFiberPrecedingCheck(child, target, boundary) {
        return child === boundary ? true : child === target ? (searchTarget = child, true) : false;
      }
      function isFiberFollowingCheck(child, target, boundary) {
        return child === boundary ? (searchBoundary = child, false) : child === target ? (null !== searchBoundary && (searchTarget = child), true) : false;
      }
      function getParentForFragmentAncestors(inst) {
        if (null === inst) return null;
        do
          inst = null === inst ? null : inst.return;
        while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
        return inst ? inst : null;
      }
      function getLowestCommonAncestor(instA, instB, getParent2) {
        for (var depthA = 0, tempA = instA; tempA; tempA = getParent2(tempA)) depthA++;
        tempA = 0;
        for (var tempB = instB; tempB; tempB = getParent2(tempB)) tempA++;
        for (; 0 < depthA - tempA; ) instA = getParent2(instA), depthA--;
        for (; 0 < tempA - depthA; ) instB = getParent2(instB), tempA--;
        for (; depthA--; ) {
          if (instA === instB || null !== instB && instA === instB.alternate)
            return instA;
          instA = getParent2(instA);
          instB = getParent2(instB);
        }
        return null;
      }
      var assign = Object.assign;
      var REACT_LEGACY_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.element");
      var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
      var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
      var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
      var REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode");
      var REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
      var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer");
      var REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context");
      var REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref");
      var REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense");
      var REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list");
      var REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo");
      var REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
      var REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity");
      var REACT_LEGACY_HIDDEN_TYPE = /* @__PURE__ */ Symbol.for("react.legacy_hidden");
      var REACT_MEMO_CACHE_SENTINEL = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel");
      var REACT_VIEW_TRANSITION_TYPE = /* @__PURE__ */ Symbol.for("react.view_transition");
      var REACT_RECOVERABLE_TYPE = /* @__PURE__ */ Symbol.for("react.recoverable");
      var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      var REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference");
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
          case REACT_VIEW_TRANSITION_TYPE:
            return "ViewTransition";
        }
        if ("object" === typeof type)
          switch (type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      var isArrayImpl = Array.isArray;
      var ReactSharedInternals = React4.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
      var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
      var sharedNotPendingObject = {
        pending: false,
        data: null,
        method: null,
        action: null
      };
      var valueStack = [];
      var index = -1;
      function createCursor(defaultValue) {
        return { current: defaultValue };
      }
      function pop(cursor) {
        0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
      }
      function push2(cursor, value) {
        index++;
        valueStack[index] = cursor.current;
        cursor.current = value;
      }
      var contextStackCursor = createCursor(null);
      var contextFiberStackCursor = createCursor(null);
      var rootInstanceStackCursor = createCursor(null);
      var hostTransitionProviderCursor = createCursor(null);
      function pushHostContainer(fiber, nextRootInstance) {
        push2(rootInstanceStackCursor, nextRootInstance);
        push2(contextFiberStackCursor, fiber);
        push2(contextStackCursor, null);
        switch (nextRootInstance.nodeType) {
          case 9:
          case 11:
            fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
            break;
          default:
            if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI)
              nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
            else
              switch (fiber) {
                case "svg":
                  fiber = 1;
                  break;
                case "math":
                  fiber = 2;
                  break;
                default:
                  fiber = 0;
              }
        }
        pop(contextStackCursor);
        push2(contextStackCursor, fiber);
      }
      function popHostContainer() {
        pop(contextStackCursor);
        pop(contextFiberStackCursor);
        pop(rootInstanceStackCursor);
      }
      function pushHostContext(fiber) {
        var stateHook = fiber.memoizedState;
        null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push2(hostTransitionProviderCursor, fiber));
        stateHook = contextStackCursor.current;
        var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
        stateHook !== JSCompiler_inline_result && (push2(contextFiberStackCursor, fiber), push2(contextStackCursor, JSCompiler_inline_result));
      }
      function popHostContext(fiber) {
        contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
        hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
      }
      var prefix;
      var suffix;
      function describeBuiltInComponentFrame(name) {
        if (void 0 === prefix)
          try {
            throw Error();
          } catch (x) {
            var match = x.stack.trim().match(/\n( *(at )?)/);
            prefix = match && match[1] || "";
            suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
          }
        return "\n" + prefix + name + suffix;
      }
      var reentry = false;
      function describeNativeComponentFrame(fn, construct) {
        if (!fn || reentry) return "";
        reentry = true;
        var previousPrepareStackTrace = Error.prepareStackTrace;
        Error.prepareStackTrace = void 0;
        try {
          var RunInRootFrame = {
            DetermineComponentFrameRoot: function() {
              try {
                if (construct) {
                  var Fake = function() {
                    throw Error();
                  };
                  Object.defineProperty(Fake.prototype, "props", {
                    set: function() {
                      throw Error();
                    }
                  });
                  if ("object" === typeof Reflect && Reflect.construct) {
                    try {
                      Reflect.construct(Fake, []);
                    } catch (x) {
                      var control = x;
                    }
                    Reflect.construct(fn, [], Fake);
                  } else {
                    try {
                      Fake.call();
                    } catch (x$1) {
                      control = x$1;
                    }
                    Fake = false;
                    try {
                      var prevProps = Object.getOwnPropertyDescriptor(
                        fn.prototype,
                        "props"
                      );
                      Object.defineProperty(fn.prototype, "props", {
                        configurable: true,
                        set: function() {
                          throw Error();
                        }
                      });
                      Fake = true;
                      new fn();
                    } finally {
                      Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
                    }
                  }
                } else {
                  try {
                    throw Error();
                  } catch (x$2) {
                    control = x$2;
                  }
                  (Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {
                  });
                }
              } catch (sample) {
                if (sample && control && "string" === typeof sample.stack)
                  return [sample.stack, control.stack];
              }
              return [null, null];
            }
          };
          RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
          var namePropDescriptor = Object.getOwnPropertyDescriptor(
            RunInRootFrame.DetermineComponentFrameRoot,
            "name"
          );
          namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(
            RunInRootFrame.DetermineComponentFrameRoot,
            "name",
            { value: "DetermineComponentFrameRoot" }
          );
          var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
          if (sampleStack && controlStack) {
            var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
            for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
              RunInRootFrame++;
            for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes(
              "DetermineComponentFrameRoot"
            ); )
              namePropDescriptor++;
            if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
              for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
                namePropDescriptor--;
            for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
              if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
                  do
                    if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                      var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                      fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
                      return frame;
                    }
                  while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
                }
                break;
              }
          }
        } finally {
          reentry = false, Error.prepareStackTrace = previousPrepareStackTrace;
        }
        return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
      }
      function describeFiber(fiber, childFiber) {
        switch (fiber.tag) {
          case 26:
          case 27:
          case 5:
            return describeBuiltInComponentFrame(fiber.type);
          case 16:
            return describeBuiltInComponentFrame("Lazy");
          case 13:
            return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
          case 19:
            return describeBuiltInComponentFrame("SuspenseList");
          case 0:
          case 15:
            return describeNativeComponentFrame(fiber.type, false);
          case 11:
            return describeNativeComponentFrame(fiber.type.render, false);
          case 1:
            return describeNativeComponentFrame(fiber.type, true);
          case 31:
            return describeBuiltInComponentFrame("Activity");
          case 30:
            return describeBuiltInComponentFrame("ViewTransition");
          default:
            return "";
        }
      }
      function getStackByFiberInDevAndProd(workInProgress2) {
        try {
          var info = "", previous = null;
          do
            info += describeFiber(workInProgress2, previous), previous = workInProgress2, workInProgress2 = workInProgress2.return;
          while (workInProgress2);
          return info;
        } catch (x) {
          return "\nError generating stack: " + x.message + "\n" + x.stack;
        }
      }
      var hasOwnProperty = Object.prototype.hasOwnProperty;
      var scheduleCallback$3 = Scheduler.unstable_scheduleCallback;
      var cancelCallback$1 = Scheduler.unstable_cancelCallback;
      var shouldYield = Scheduler.unstable_shouldYield;
      var requestPaint = Scheduler.unstable_requestPaint;
      var now = Scheduler.unstable_now;
      var getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel;
      var ImmediatePriority = Scheduler.unstable_ImmediatePriority;
      var UserBlockingPriority = Scheduler.unstable_UserBlockingPriority;
      var NormalPriority$1 = Scheduler.unstable_NormalPriority;
      var LowPriority = Scheduler.unstable_LowPriority;
      var IdlePriority = Scheduler.unstable_IdlePriority;
      var log$1 = Scheduler.log;
      var unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue;
      var rendererID = null;
      var injectedHook = null;
      function setIsStrictModeForDevtools(newIsStrictMode) {
        "function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
        if (injectedHook && "function" === typeof injectedHook.setStrictMode)
          try {
            injectedHook.setStrictMode(rendererID, newIsStrictMode);
          } catch (err) {
          }
      }
      var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
      var log = Math.log;
      var LN2 = Math.LN2;
      function clz32Fallback(x) {
        x >>>= 0;
        return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
      }
      var nextTransitionUpdateLane = 256;
      var nextTransitionDeferredLane = 262144;
      var nextRetryLane = 4194304;
      function getHighestPriorityLanes(lanes) {
        var pendingSyncLanes = lanes & 42;
        if (0 !== pendingSyncLanes) return pendingSyncLanes;
        switch (lanes & -lanes) {
          case 1:
            return 1;
          case 2:
            return 2;
          case 4:
            return 4;
          case 8:
            return 8;
          case 16:
            return 16;
          case 32:
            return 32;
          case 64:
            return 64;
          case 128:
            return 128;
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
            return lanes & -lanes;
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
            return lanes & 3932160;
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
            return lanes & 62914560;
          case 67108864:
            return 67108864;
          case 134217728:
            return 134217728;
          case 268435456:
            return 268435456;
          case 536870912:
            return 536870912;
          case 1073741824:
            return 0;
          default:
            return lanes;
        }
      }
      function getNextLanes(root2, wipLanes, rootHasPendingCommit) {
        var pendingLanes = root2.pendingLanes;
        if (0 === pendingLanes) return 0;
        var nextLanes = 0, suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes;
        root2 = root2.warmLanes;
        var nonIdlePendingLanes = pendingLanes & 134217727;
        0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
        return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
      }
      function checkIfRootIsPrerendering(root2, renderLanes2) {
        return 0 === (root2.pendingLanes & ~(root2.suspendedLanes & ~root2.pingedLanes) & renderLanes2);
      }
      function getEntangledLanes(root2, renderLanes2) {
        0 !== (renderLanes2 & 8) && (renderLanes2 |= renderLanes2 & 32);
        var allEntangledLanes = root2.entangledLanes;
        if (0 !== allEntangledLanes)
          for (root2 = root2.entanglements, allEntangledLanes &= renderLanes2; 0 < allEntangledLanes; ) {
            var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
            renderLanes2 |= root2[index$4];
            allEntangledLanes &= ~lane;
          }
        return renderLanes2;
      }
      function computeExpirationTime(lane, currentTime) {
        switch (lane) {
          case 1:
          case 2:
          case 4:
          case 8:
          case 64:
            return currentTime + 250;
          case 16:
          case 32:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
            return currentTime + 5e3;
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
            return -1;
          case 67108864:
          case 134217728:
          case 268435456:
          case 536870912:
          case 1073741824:
            return -1;
          default:
            return -1;
        }
      }
      function claimNextRetryLane() {
        var lane = nextRetryLane;
        nextRetryLane <<= 1;
        0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
        return lane;
      }
      function createLaneMap(initial) {
        for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
        return laneMap;
      }
      function markRootUpdated$1(root2, updateLane) {
        root2.pendingLanes |= updateLane;
        268435456 !== updateLane && (root2.suspendedLanes = 0, root2.pingedLanes = 0, root2.warmLanes = 0);
      }
      function markRootFinished(root2, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
        var previouslyPendingLanes = root2.pendingLanes;
        root2.pendingLanes = remainingLanes;
        root2.suspendedLanes = 0;
        root2.pingedLanes = 0;
        root2.warmLanes = 0;
        root2.expiredLanes &= remainingLanes;
        root2.entangledLanes &= remainingLanes;
        root2.errorRecoveryDisabledLanes &= remainingLanes;
        root2.shellSuspendCounter = 0;
        var entanglements = root2.entanglements, expirationTimes = root2.expirationTimes, hiddenUpdates = root2.hiddenUpdates;
        for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes; ) {
          var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
          entanglements[index$7] = 0;
          expirationTimes[index$7] = -1;
          var hiddenUpdatesForLane = hiddenUpdates[index$7];
          if (null !== hiddenUpdatesForLane)
            for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
              var update = hiddenUpdatesForLane[index$7];
              null !== update && (update.lane &= -536870913);
            }
          remainingLanes &= ~lane;
        }
        0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, 0);
        0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root2.tag && (root2.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
      }
      function markSpawnedDeferredLane(root2, spawnedLane, entangledLanes) {
        root2.pendingLanes |= spawnedLane;
        root2.suspendedLanes &= ~spawnedLane;
        var spawnedLaneIndex = 31 - clz32(spawnedLane);
        root2.entangledLanes |= spawnedLane;
        root2.entanglements[spawnedLaneIndex] = root2.entanglements[spawnedLaneIndex] | 1073741824 | entangledLanes & 261930;
      }
      function markRootEntangled(root2, entangledLanes) {
        var rootEntangledLanes = root2.entangledLanes |= entangledLanes;
        for (root2 = root2.entanglements; rootEntangledLanes; ) {
          var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
          lane & entangledLanes | root2[index$8] & entangledLanes && (root2[index$8] |= entangledLanes);
          rootEntangledLanes &= ~lane;
        }
      }
      function getBumpedLaneForHydration(root2, renderLanes2) {
        var renderLane = renderLanes2 & -renderLanes2;
        renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
        return 0 !== (renderLane & (root2.suspendedLanes | renderLanes2)) ? 0 : renderLane;
      }
      function getBumpedLaneForHydrationByLane(lane) {
        switch (lane) {
          case 2:
            lane = 1;
            break;
          case 8:
            lane = 4;
            break;
          case 32:
            lane = 16;
            break;
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
            lane = 128;
            break;
          case 268435456:
            lane = 134217728;
            break;
          default:
            lane = 0;
        }
        return lane;
      }
      function lanesToEventPriority(lanes) {
        lanes &= -lanes;
        return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 134217727) ? 32 : 268435456 : 8 : 2;
      }
      function resolveUpdatePriority() {
        var updatePriority = ReactDOMSharedInternals.p;
        if (0 !== updatePriority) return updatePriority;
        updatePriority = window.event;
        return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
      }
      function runWithPriority(priority, fn) {
        var previousPriority = ReactDOMSharedInternals.p;
        try {
          return ReactDOMSharedInternals.p = priority, fn();
        } finally {
          ReactDOMSharedInternals.p = previousPriority;
        }
      }
      var randomKey = Math.random().toString(36).slice(2);
      var internalInstanceKey = "__reactFiber$" + randomKey;
      var internalPropsKey = "__reactProps$" + randomKey;
      var internalContainerInstanceKey = "__reactContainer$" + randomKey;
      var internalEventHandlersKey = "__reactEvents$" + randomKey;
      var internalEventHandlerListenersKey = "__reactListeners$" + randomKey;
      var internalEventHandlesSetKey = "__reactHandles$" + randomKey;
      var internalRootNodeResourcesKey = "__reactResources$" + randomKey;
      var internalHoistableMarker = "__reactMarker$" + randomKey;
      var internalLoadPendingKey = "__reactLoad$" + randomKey;
      function detachDeletedInstance(node) {
        delete node[internalInstanceKey];
        delete node[internalPropsKey];
        delete node[internalEventHandlerListenersKey];
        delete node[internalEventHandlesSetKey];
      }
      function getClosestInstanceFromNode(targetNode) {
        var targetInst;
        if (targetInst = targetNode[internalInstanceKey]) return targetInst;
        for (var parentNode = targetNode.parentNode; parentNode; ) {
          if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
            parentNode = targetInst.alternate;
            if (null !== targetInst.child || null !== parentNode && null !== parentNode.child)
              for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode; ) {
                if (parentNode = targetNode[internalInstanceKey]) return parentNode;
                targetNode = getParentHydrationBoundary(targetNode);
              }
            return targetInst;
          }
          targetNode = parentNode;
          parentNode = targetNode.parentNode;
        }
        return null;
      }
      function getInstanceFromNode(node) {
        if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
          var tag = node.tag;
          if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag)
            return node;
        }
        return null;
      }
      function getNodeFromInstance(inst) {
        var tag = inst.tag;
        if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
        throw Error(formatProdErrorMessage(33));
      }
      function getResourcesFromRoot(root2) {
        var resources = root2[internalRootNodeResourcesKey];
        resources || (resources = root2[internalRootNodeResourcesKey] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() });
        return resources;
      }
      function markNodeAsHoistable(node) {
        node[internalHoistableMarker] = true;
      }
      function clearPendingLoadOnNode(node) {
        node[internalLoadPendingKey] = void 0;
      }
      var allNativeEvents = /* @__PURE__ */ new Set();
      var registrationNameDependencies = {};
      function registerTwoPhaseEvent(registrationName, dependencies) {
        registerDirectEvent(registrationName, dependencies);
        registerDirectEvent(registrationName + "Capture", dependencies);
      }
      function registerDirectEvent(registrationName, dependencies) {
        registrationNameDependencies[registrationName] = dependencies;
        for (registrationName = 0; registrationName < dependencies.length; registrationName++)
          allNativeEvents.add(dependencies[registrationName]);
      }
      var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
        "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
      );
      var illegalAttributeNameCache = {};
      var validatedAttributeNameCache = {};
      function isAttributeNameSafe(attributeName) {
        if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
          return true;
        if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return false;
        if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
          return validatedAttributeNameCache[attributeName] = true;
        illegalAttributeNameCache[attributeName] = true;
        return false;
      }
      var viewTransitionMutationContext = false;
      function pushMutationContext() {
        var prev = viewTransitionMutationContext;
        viewTransitionMutationContext = false;
        return prev;
      }
      function setValueForAttribute(node, name, value) {
        if (isAttributeNameSafe(name))
          if (null === value) node.removeAttribute(name);
          else {
            switch (typeof value) {
              case "undefined":
              case "function":
              case "symbol":
                node.removeAttribute(name);
                return;
              case "boolean":
                var prefix$10 = name.toLowerCase().slice(0, 5);
                if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
                  node.removeAttribute(name);
                  return;
                }
            }
            node.setAttribute(name, value);
          }
      }
      function setValueForKnownAttribute(node, name, value) {
        if (null === value) node.removeAttribute(name);
        else {
          switch (typeof value) {
            case "undefined":
            case "function":
            case "symbol":
            case "boolean":
              node.removeAttribute(name);
              return;
          }
          node.setAttribute(name, value);
        }
      }
      function setValueForNamespacedAttribute(node, namespace, name, value) {
        if (null === value) node.removeAttribute(name);
        else {
          switch (typeof value) {
            case "undefined":
            case "function":
            case "symbol":
            case "boolean":
              node.removeAttribute(name);
              return;
          }
          node.setAttributeNS(namespace, name, value);
        }
      }
      function getToStringValue(value) {
        switch (typeof value) {
          case "bigint":
          case "boolean":
          case "number":
          case "string":
          case "undefined":
            return value;
          case "object":
            return value;
          default:
            return "";
        }
      }
      function isCheckable(elem) {
        var type = elem.type;
        return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
      }
      function trackValueOnNode(node, valueField, currentValue) {
        var descriptor = Object.getOwnPropertyDescriptor(
          node.constructor.prototype,
          valueField
        );
        if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
          var get = descriptor.get, set = descriptor.set;
          Object.defineProperty(node, valueField, {
            configurable: true,
            get: function() {
              return get.call(this);
            },
            set: function(value) {
              currentValue = "" + value;
              set.call(this, value);
            }
          });
          Object.defineProperty(node, valueField, {
            enumerable: descriptor.enumerable
          });
          return {
            getValue: function() {
              return currentValue;
            },
            setValue: function(value) {
              currentValue = "" + value;
            },
            stopTracking: function() {
              node._valueTracker = null;
              delete node[valueField];
            }
          };
        }
      }
      function track(node) {
        if (!node._valueTracker) {
          var valueField = isCheckable(node) ? "checked" : "value";
          node._valueTracker = trackValueOnNode(
            node,
            valueField,
            "" + node[valueField]
          );
        }
      }
      function updateValueIfChanged(node) {
        if (!node) return false;
        var tracker = node._valueTracker;
        if (!tracker) return true;
        var lastValue = tracker.getValue();
        var value = "";
        node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
        node = value;
        return node !== lastValue ? (tracker.setValue(node), true) : false;
      }
      var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
      function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
        return value.replace(
          escapeSelectorAttributeValueInsideDoubleQuotesRegex,
          function(ch) {
            return "\\" + ch.charCodeAt(0).toString(16) + " ";
          }
        );
      }
      function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
        element.name = "";
        null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
        if (null != value)
          if ("number" === type) {
            if (0 === value && "" === element.value || element.value != value)
              element.value = "" + getToStringValue(value);
          } else
            element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
        else
          "submit" !== type && "reset" !== type || element.removeAttribute("value");
        null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
        null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
        null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
        null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
      }
      function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating2) {
        null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
        if (null != value || null != defaultValue) {
          if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
            track(element);
            return;
          }
          defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
          value = null != value ? "" + getToStringValue(value) : defaultValue;
          isHydrating2 || value === element.value || (element.value = value);
          element.defaultValue = value;
        }
        checked = null != checked ? checked : defaultChecked;
        checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
        element.checked = isHydrating2 ? element.checked : !!checked;
        element.defaultChecked = !!checked;
        null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
        track(element);
      }
      function setDefaultValue(node, value) {
        node.defaultValue !== "" + value && (node.defaultValue = "" + value);
      }
      function updateOptions(node, multiple, propValue, setDefaultSelected) {
        node = node.options;
        if (multiple) {
          multiple = {};
          for (var i = 0; i < propValue.length; i++)
            multiple["$" + propValue[i]] = true;
          for (propValue = 0; propValue < node.length; propValue++)
            i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = true);
        } else {
          propValue = "" + getToStringValue(propValue);
          multiple = null;
          for (i = 0; i < node.length; i++) {
            if (node[i].value === propValue) {
              node[i].selected = true;
              setDefaultSelected && (node[i].defaultSelected = true);
              return;
            }
            null !== multiple || node[i].disabled || (multiple = node[i]);
          }
          null !== multiple && (multiple.selected = true);
        }
      }
      function updateTextarea(element, value, defaultValue) {
        if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
          element.defaultValue !== value && (element.defaultValue = value);
          return;
        }
        element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
      }
      function initTextarea(element, value, defaultValue, children) {
        if (null == value) {
          if (null != children) {
            if (null != defaultValue) throw Error(formatProdErrorMessage(92));
            if (isArrayImpl(children)) {
              if (1 < children.length) throw Error(formatProdErrorMessage(93));
              children = children[0];
            }
            defaultValue = children;
          }
          null == defaultValue && (defaultValue = "");
          value = defaultValue;
        }
        defaultValue = getToStringValue(value);
        element.defaultValue = defaultValue;
        children = element.textContent;
        children === defaultValue && "" !== children && null !== children && (element.value = children);
        track(element);
      }
      function setTextContent(node, text) {
        if (text) {
          var firstChild = node.firstChild;
          if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
            firstChild.nodeValue = text;
            return;
          }
        }
        node.textContent = text;
      }
      var unitlessNumbers = new Set(
        "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
          " "
        )
      );
      function setValueForStyle(style2, styleName, value) {
        var isCustomProperty = 0 === styleName.indexOf("--");
        null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style2.setProperty(styleName, "") : "float" === styleName ? style2.cssFloat = "" : style2[styleName] = "" : isCustomProperty ? style2.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style2.cssFloat = value : style2[styleName] = ("" + value).trim() : style2[styleName] = value + "px";
      }
      function setValueForStyles(node, styles, prevStyles) {
        if (null != styles && "object" !== typeof styles)
          throw Error(formatProdErrorMessage(62));
        node = node.style;
        if (null != prevStyles) {
          for (var styleName in prevStyles)
            !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = true);
          for (var styleName$16 in styles)
            styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = true);
        } else
          for (var styleName$17 in styles)
            styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
      }
      function isCustomElement(tagName) {
        if (-1 === tagName.indexOf("-")) return false;
        switch (tagName) {
          case "annotation-xml":
          case "color-profile":
          case "font-face":
          case "font-face-src":
          case "font-face-uri":
          case "font-face-format":
          case "font-face-name":
          case "missing-glyph":
            return false;
          default:
            return true;
        }
      }
      var aliases = /* @__PURE__ */ new Map([
        ["acceptCharset", "accept-charset"],
        ["htmlFor", "for"],
        ["httpEquiv", "http-equiv"],
        ["crossOrigin", "crossorigin"],
        ["accentHeight", "accent-height"],
        ["alignmentBaseline", "alignment-baseline"],
        ["arabicForm", "arabic-form"],
        ["baselineShift", "baseline-shift"],
        ["capHeight", "cap-height"],
        ["clipPath", "clip-path"],
        ["clipRule", "clip-rule"],
        ["colorInterpolation", "color-interpolation"],
        ["colorInterpolationFilters", "color-interpolation-filters"],
        ["colorProfile", "color-profile"],
        ["colorRendering", "color-rendering"],
        ["dominantBaseline", "dominant-baseline"],
        ["enableBackground", "enable-background"],
        ["fillOpacity", "fill-opacity"],
        ["fillRule", "fill-rule"],
        ["floodColor", "flood-color"],
        ["floodOpacity", "flood-opacity"],
        ["fontFamily", "font-family"],
        ["fontSize", "font-size"],
        ["fontSizeAdjust", "font-size-adjust"],
        ["fontStretch", "font-stretch"],
        ["fontStyle", "font-style"],
        ["fontVariant", "font-variant"],
        ["fontWeight", "font-weight"],
        ["glyphName", "glyph-name"],
        ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
        ["glyphOrientationVertical", "glyph-orientation-vertical"],
        ["horizAdvX", "horiz-adv-x"],
        ["horizOriginX", "horiz-origin-x"],
        ["imageRendering", "image-rendering"],
        ["letterSpacing", "letter-spacing"],
        ["lightingColor", "lighting-color"],
        ["markerEnd", "marker-end"],
        ["markerMid", "marker-mid"],
        ["markerStart", "marker-start"],
        ["maskType", "mask-type"],
        ["overlinePosition", "overline-position"],
        ["overlineThickness", "overline-thickness"],
        ["paintOrder", "paint-order"],
        ["panose-1", "panose-1"],
        ["pointerEvents", "pointer-events"],
        ["renderingIntent", "rendering-intent"],
        ["shapeRendering", "shape-rendering"],
        ["stopColor", "stop-color"],
        ["stopOpacity", "stop-opacity"],
        ["strikethroughPosition", "strikethrough-position"],
        ["strikethroughThickness", "strikethrough-thickness"],
        ["strokeDasharray", "stroke-dasharray"],
        ["strokeDashoffset", "stroke-dashoffset"],
        ["strokeLinecap", "stroke-linecap"],
        ["strokeLinejoin", "stroke-linejoin"],
        ["strokeMiterlimit", "stroke-miterlimit"],
        ["strokeOpacity", "stroke-opacity"],
        ["strokeWidth", "stroke-width"],
        ["textAnchor", "text-anchor"],
        ["textDecoration", "text-decoration"],
        ["textRendering", "text-rendering"],
        ["transformOrigin", "transform-origin"],
        ["underlinePosition", "underline-position"],
        ["underlineThickness", "underline-thickness"],
        ["unicodeBidi", "unicode-bidi"],
        ["unicodeRange", "unicode-range"],
        ["unitsPerEm", "units-per-em"],
        ["vAlphabetic", "v-alphabetic"],
        ["vHanging", "v-hanging"],
        ["vIdeographic", "v-ideographic"],
        ["vMathematical", "v-mathematical"],
        ["vectorEffect", "vector-effect"],
        ["vertAdvY", "vert-adv-y"],
        ["vertOriginX", "vert-origin-x"],
        ["vertOriginY", "vert-origin-y"],
        ["wordSpacing", "word-spacing"],
        ["writingMode", "writing-mode"],
        ["xmlnsXlink", "xmlns:xlink"],
        ["xHeight", "x-height"]
      ]);
      var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
      function sanitizeURL(url) {
        return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
      }
      function noop$1() {
      }
      var currentReplayingEvent = null;
      function getEventTarget(nativeEvent) {
        nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
        nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
        return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
      }
      var restoreTarget = null;
      var restoreQueue = null;
      function restoreStateOfTarget(target) {
        var internalInstance = getInstanceFromNode(target);
        if (internalInstance && (target = internalInstance.stateNode)) {
          var props = target[internalPropsKey] || null;
          a: switch (target = internalInstance.stateNode, internalInstance.type) {
            case "input":
              updateInput(
                target,
                props.value,
                props.defaultValue,
                props.defaultValue,
                props.checked,
                props.defaultChecked,
                props.type,
                props.name
              );
              internalInstance = props.name;
              if ("radio" === props.type && null != internalInstance) {
                for (props = target; props.parentNode; ) props = props.parentNode;
                props = props.querySelectorAll(
                  'input[name="' + escapeSelectorAttributeValueInsideDoubleQuotes(
                    "" + internalInstance
                  ) + '"][type="radio"]'
                );
                for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
                  var otherNode = props[internalInstance];
                  if (otherNode !== target && otherNode.form === target.form) {
                    var otherProps = otherNode[internalPropsKey] || null;
                    if (!otherProps) throw Error(formatProdErrorMessage(90));
                    updateInput(
                      otherNode,
                      otherProps.value,
                      otherProps.defaultValue,
                      otherProps.defaultValue,
                      otherProps.checked,
                      otherProps.defaultChecked,
                      otherProps.type,
                      otherProps.name
                    );
                  }
                }
                for (internalInstance = 0; internalInstance < props.length; internalInstance++)
                  otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
              }
              break a;
            case "textarea":
              updateTextarea(target, props.value, props.defaultValue);
              break a;
            case "select":
              internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, false);
          }
        }
      }
      var isInsideEventHandler = false;
      function batchedUpdates$1(fn, a, b) {
        if (isInsideEventHandler) return fn(a, b);
        isInsideEventHandler = true;
        try {
          var JSCompiler_inline_result = fn(a);
          return JSCompiler_inline_result;
        } finally {
          if (isInsideEventHandler = false, null !== restoreTarget || null !== restoreQueue) {
            if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn))
              for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
          }
        }
      }
      function getListener(inst, registrationName) {
        var stateNode = inst.stateNode;
        if (null === stateNode) return null;
        var props = stateNode[internalPropsKey] || null;
        if (null === props) return null;
        stateNode = props[registrationName];
        a: switch (registrationName) {
          case "onClick":
          case "onClickCapture":
          case "onDoubleClick":
          case "onDoubleClickCapture":
          case "onMouseDown":
          case "onMouseDownCapture":
          case "onMouseMove":
          case "onMouseMoveCapture":
          case "onMouseUp":
          case "onMouseUpCapture":
          case "onMouseEnter":
            (props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
            inst = !props;
            break a;
          default:
            inst = false;
        }
        if (inst) return null;
        if (stateNode && "function" !== typeof stateNode)
          throw Error(
            formatProdErrorMessage(231, registrationName, typeof stateNode)
          );
        return stateNode;
      }
      var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
      var passiveBrowserEventsSupported = false;
      if (canUseDOM)
        try {
          options = {};
          Object.defineProperty(options, "passive", {
            get: function() {
              passiveBrowserEventsSupported = true;
            }
          });
          window.addEventListener("test", options, options);
          window.removeEventListener("test", options, options);
        } catch (e) {
          passiveBrowserEventsSupported = false;
        }
      var options;
      var root = null;
      var startText = null;
      var fallbackText = null;
      function getData() {
        if (fallbackText) return fallbackText;
        var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
        for (start = 0; start < startLength && startValue[start] === endValue[start]; start++) ;
        var minEnd = startLength - start;
        for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++) ;
        return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
      }
      function getEventCharCode(nativeEvent) {
        var keyCode = nativeEvent.keyCode;
        "charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
        10 === nativeEvent && (nativeEvent = 13);
        return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
      }
      function functionThatReturnsTrue() {
        return true;
      }
      function functionThatReturnsFalse() {
        return false;
      }
      function createSyntheticEvent(Interface) {
        function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
          this._reactName = reactName;
          this._targetInst = targetInst;
          this.type = reactEventType;
          this.nativeEvent = nativeEvent;
          this.target = nativeEventTarget;
          this.currentTarget = null;
          for (var propName in Interface)
            Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
          this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : false === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
          this.isPropagationStopped = functionThatReturnsFalse;
          return this;
        }
        assign(SyntheticBaseEvent.prototype, {
          preventDefault: function() {
            this.defaultPrevented = true;
            var event = this.nativeEvent;
            event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = false), this.isDefaultPrevented = functionThatReturnsTrue);
          },
          stopPropagation: function() {
            var event = this.nativeEvent;
            event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = true), this.isPropagationStopped = functionThatReturnsTrue);
          },
          persist: function() {
          },
          isPersistent: functionThatReturnsTrue
        });
        return SyntheticBaseEvent;
      }
      var EventInterface = {
        eventPhase: 0,
        bubbles: 0,
        cancelable: 0,
        timeStamp: function(event) {
          return event.timeStamp || Date.now();
        },
        defaultPrevented: 0,
        isTrusted: 0
      };
      var SyntheticEvent = createSyntheticEvent(EventInterface);
      var UIEventInterface = assign({}, EventInterface, { view: 0, detail: 0 });
      var SyntheticUIEvent = createSyntheticEvent(UIEventInterface);
      var lastMovementX;
      var lastMovementY;
      var lastMouseEvent;
      var MouseEventInterface = assign({}, UIEventInterface, {
        screenX: 0,
        screenY: 0,
        clientX: 0,
        clientY: 0,
        pageX: 0,
        pageY: 0,
        ctrlKey: 0,
        shiftKey: 0,
        altKey: 0,
        metaKey: 0,
        getModifierState: getEventModifierState,
        button: 0,
        buttons: 0,
        relatedTarget: function(event) {
          return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
        },
        movementX: function(event) {
          if ("movementX" in event) return event.movementX;
          event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
          return lastMovementX;
        },
        movementY: function(event) {
          return "movementY" in event ? event.movementY : lastMovementY;
        }
      });
      var SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface);
      var DragEventInterface = assign({}, MouseEventInterface, { dataTransfer: 0 });
      var SyntheticDragEvent = createSyntheticEvent(DragEventInterface);
      var FocusEventInterface = assign({}, UIEventInterface, { relatedTarget: 0 });
      var SyntheticFocusEvent = createSyntheticEvent(FocusEventInterface);
      var AnimationEventInterface = assign({}, EventInterface, {
        animationName: 0,
        elapsedTime: 0,
        pseudoElement: 0
      });
      var SyntheticAnimationEvent = createSyntheticEvent(AnimationEventInterface);
      var ClipboardEventInterface = assign({}, EventInterface, {
        clipboardData: function(event) {
          return "clipboardData" in event ? event.clipboardData : window.clipboardData;
        }
      });
      var SyntheticClipboardEvent = createSyntheticEvent(ClipboardEventInterface);
      var CompositionEventInterface = assign({}, EventInterface, { data: 0 });
      var SyntheticCompositionEvent = createSyntheticEvent(CompositionEventInterface);
      var normalizeKey = {
        Esc: "Escape",
        Spacebar: " ",
        Left: "ArrowLeft",
        Up: "ArrowUp",
        Right: "ArrowRight",
        Down: "ArrowDown",
        Del: "Delete",
        Win: "OS",
        Menu: "ContextMenu",
        Apps: "ContextMenu",
        Scroll: "ScrollLock",
        MozPrintableKey: "Unidentified"
      };
      var translateToKey = {
        8: "Backspace",
        9: "Tab",
        12: "Clear",
        13: "Enter",
        16: "Shift",
        17: "Control",
        18: "Alt",
        19: "Pause",
        20: "CapsLock",
        27: "Escape",
        32: " ",
        33: "PageUp",
        34: "PageDown",
        35: "End",
        36: "Home",
        37: "ArrowLeft",
        38: "ArrowUp",
        39: "ArrowRight",
        40: "ArrowDown",
        45: "Insert",
        46: "Delete",
        112: "F1",
        113: "F2",
        114: "F3",
        115: "F4",
        116: "F5",
        117: "F6",
        118: "F7",
        119: "F8",
        120: "F9",
        121: "F10",
        122: "F11",
        123: "F12",
        144: "NumLock",
        145: "ScrollLock",
        224: "Meta"
      };
      var modifierKeyToProp = {
        Alt: "altKey",
        Control: "ctrlKey",
        Meta: "metaKey",
        Shift: "shiftKey"
      };
      function modifierStateGetter(keyArg) {
        var nativeEvent = this.nativeEvent;
        return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : false;
      }
      function getEventModifierState() {
        return modifierStateGetter;
      }
      var KeyboardEventInterface = assign({}, UIEventInterface, {
        key: function(nativeEvent) {
          if (nativeEvent.key) {
            var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
            if ("Unidentified" !== key) return key;
          }
          return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
        },
        code: 0,
        location: 0,
        ctrlKey: 0,
        shiftKey: 0,
        altKey: 0,
        metaKey: 0,
        repeat: 0,
        locale: 0,
        getModifierState: getEventModifierState,
        charCode: function(event) {
          return "keypress" === event.type ? getEventCharCode(event) : 0;
        },
        keyCode: function(event) {
          return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
        },
        which: function(event) {
          return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
        }
      });
      var SyntheticKeyboardEvent = createSyntheticEvent(KeyboardEventInterface);
      var PointerEventInterface = assign({}, MouseEventInterface, {
        pointerId: 0,
        width: 0,
        height: 0,
        pressure: 0,
        tangentialPressure: 0,
        tiltX: 0,
        tiltY: 0,
        twist: 0,
        pointerType: 0,
        isPrimary: 0
      });
      var SyntheticPointerEvent = createSyntheticEvent(PointerEventInterface);
      var SubmitEventInterface = assign({}, EventInterface, { submitter: 0 });
      var SyntheticSubmitEvent = createSyntheticEvent(SubmitEventInterface);
      var TouchEventInterface = assign({}, UIEventInterface, {
        touches: 0,
        targetTouches: 0,
        changedTouches: 0,
        altKey: 0,
        metaKey: 0,
        ctrlKey: 0,
        shiftKey: 0,
        getModifierState: getEventModifierState
      });
      var SyntheticTouchEvent = createSyntheticEvent(TouchEventInterface);
      var TransitionEventInterface = assign({}, EventInterface, {
        propertyName: 0,
        elapsedTime: 0,
        pseudoElement: 0
      });
      var SyntheticTransitionEvent = createSyntheticEvent(TransitionEventInterface);
      var WheelEventInterface = assign({}, MouseEventInterface, {
        deltaX: function(event) {
          return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
        },
        deltaY: function(event) {
          return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
        },
        deltaZ: 0,
        deltaMode: 0
      });
      var SyntheticWheelEvent = createSyntheticEvent(WheelEventInterface);
      var ToggleEventInterface = assign({}, EventInterface, {
        newState: 0,
        oldState: 0,
        source: 0
      });
      var SyntheticToggleEvent = createSyntheticEvent(ToggleEventInterface);
      var END_KEYCODES = [9, 13, 27, 32];
      var canUseCompositionEvent = canUseDOM && "CompositionEvent" in window;
      var documentMode = null;
      canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
      var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode;
      var useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode);
      var SPACEBAR_CHAR = String.fromCharCode(32);
      var hasSpaceKeypress = false;
      function isFallbackCompositionEnd(domEventName, nativeEvent) {
        switch (domEventName) {
          case "keyup":
            return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
          case "keydown":
            return 229 !== nativeEvent.keyCode;
          case "keypress":
          case "mousedown":
          case "focusout":
            return true;
          default:
            return false;
        }
      }
      function getDataFromCustomEvent(nativeEvent) {
        nativeEvent = nativeEvent.detail;
        return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
      }
      var isComposing = false;
      function getNativeBeforeInputChars(domEventName, nativeEvent) {
        switch (domEventName) {
          case "compositionend":
            return getDataFromCustomEvent(nativeEvent);
          case "keypress":
            if (32 !== nativeEvent.which) return null;
            hasSpaceKeypress = true;
            return SPACEBAR_CHAR;
          case "textInput":
            return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
          default:
            return null;
        }
      }
      function getFallbackBeforeInputChars(domEventName, nativeEvent) {
        if (isComposing)
          return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = false, domEventName) : null;
        switch (domEventName) {
          case "paste":
            return null;
          case "keypress":
            if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
              if (nativeEvent.char && 1 < nativeEvent.char.length)
                return nativeEvent.char;
              if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
            }
            return null;
          case "compositionend":
            return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
          default:
            return null;
        }
      }
      var supportedInputTypes = {
        color: true,
        date: true,
        datetime: true,
        "datetime-local": true,
        email: true,
        month: true,
        number: true,
        password: true,
        range: true,
        search: true,
        tel: true,
        text: true,
        time: true,
        url: true,
        week: true
      };
      function isTextInputElement(elem) {
        var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
        return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? true : false;
      }
      function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
        restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
        inst = accumulateTwoPhaseListeners(inst, "onChange");
        0 < inst.length && (nativeEvent = new SyntheticEvent(
          "onChange",
          "change",
          null,
          nativeEvent,
          target
        ), dispatchQueue.push({ event: nativeEvent, listeners: inst }));
      }
      var activeElement$1 = null;
      var activeElementInst$1 = null;
      function runEventInBatch(dispatchQueue) {
        processDispatchQueue(dispatchQueue, 0);
      }
      function getInstIfValueChanged(targetInst) {
        var targetNode = getNodeFromInstance(targetInst);
        if (updateValueIfChanged(targetNode)) return targetInst;
      }
      function getTargetInstForChangeEvent(domEventName, targetInst) {
        if ("change" === domEventName) return targetInst;
      }
      var isInputEventSupported = false;
      if (canUseDOM) {
        if (canUseDOM) {
          isSupported$jscomp$inline_474 = "oninput" in document;
          if (!isSupported$jscomp$inline_474) {
            element$jscomp$inline_475 = document.createElement("div");
            element$jscomp$inline_475.setAttribute("oninput", "return;");
            isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
          }
          JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
        } else JSCompiler_inline_result$jscomp$318 = false;
        isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
      }
      var JSCompiler_inline_result$jscomp$318;
      var isSupported$jscomp$inline_474;
      var element$jscomp$inline_475;
      function stopWatchingForValueChange() {
        activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
      }
      function handlePropertyChange(nativeEvent) {
        if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
          var dispatchQueue = [];
          createAndAccumulateChangeEvent(
            dispatchQueue,
            activeElementInst$1,
            nativeEvent,
            getEventTarget(nativeEvent)
          );
          batchedUpdates$1(runEventInBatch, dispatchQueue);
        }
      }
      function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
        "focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
      }
      function getTargetInstForInputEventPolyfill(domEventName) {
        if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName)
          return getInstIfValueChanged(activeElementInst$1);
      }
      function getTargetInstForClickEvent(domEventName, targetInst) {
        if ("click" === domEventName) return getInstIfValueChanged(targetInst);
      }
      function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
        if ("input" === domEventName || "change" === domEventName)
          return getInstIfValueChanged(targetInst);
      }
      function is(x, y) {
        return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
      }
      var objectIs = "function" === typeof Object.is ? Object.is : is;
      function shallowEqual(objA, objB) {
        if (objectIs(objA, objB)) return true;
        if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB)
          return false;
        var keysA = Object.keys(objA), keysB = Object.keys(objB);
        if (keysA.length !== keysB.length) return false;
        for (keysB = 0; keysB < keysA.length; keysB++) {
          var currentKey = keysA[keysB];
          if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey]))
            return false;
        }
        return true;
      }
      function getActiveElement(doc) {
        doc = doc || ("undefined" !== typeof document ? document : void 0);
        if ("undefined" === typeof doc) return null;
        try {
          return doc.activeElement || doc.body;
        } catch (e$20) {
          return doc.body;
        }
      }
      function getLeafNode(node) {
        for (; node && node.firstChild; ) node = node.firstChild;
        return node;
      }
      function getNodeForCharacterOffset(root2, offset) {
        var node = getLeafNode(root2);
        root2 = 0;
        for (var nodeEnd; node; ) {
          if (3 === node.nodeType) {
            nodeEnd = root2 + node.textContent.length;
            if (root2 <= offset && nodeEnd >= offset)
              return { node, offset: offset - root2 };
            root2 = nodeEnd;
          }
          a: {
            for (; node; ) {
              if (node.nextSibling) {
                node = node.nextSibling;
                break a;
              }
              node = node.parentNode;
            }
            node = void 0;
          }
          node = getLeafNode(node);
        }
      }
      function containsNode(outerNode, innerNode) {
        return outerNode && innerNode ? outerNode === innerNode ? true : outerNode && 3 === outerNode.nodeType ? false : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : false : false;
      }
      function getActiveElementDeep(containerInfo) {
        containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
        for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement; ) {
          try {
            var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
          } catch (err) {
            JSCompiler_inline_result = false;
          }
          if (JSCompiler_inline_result) containerInfo = element.contentWindow;
          else break;
          element = getActiveElement(containerInfo.document);
        }
        return element;
      }
      function hasSelectionCapabilities(elem) {
        var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
        return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
      }
      var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode;
      var activeElement = null;
      var activeElementInst = null;
      var lastSelection = null;
      var mouseDown = false;
      function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
        var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
        mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = { start: doc.selectionStart, end: doc.selectionEnd } : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
          anchorNode: doc.anchorNode,
          anchorOffset: doc.anchorOffset,
          focusNode: doc.focusNode,
          focusOffset: doc.focusOffset
        }), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent(
          "onSelect",
          "select",
          null,
          nativeEvent,
          nativeEventTarget
        ), dispatchQueue.push({ event: nativeEvent, listeners: doc }), nativeEvent.target = activeElement)));
      }
      function makePrefixMap(styleProp, eventName) {
        var prefixes = {};
        prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
        prefixes["Webkit" + styleProp] = "webkit" + eventName;
        prefixes["Moz" + styleProp] = "moz" + eventName;
        return prefixes;
      }
      var vendorPrefixes = {
        animationend: makePrefixMap("Animation", "AnimationEnd"),
        animationiteration: makePrefixMap("Animation", "AnimationIteration"),
        animationstart: makePrefixMap("Animation", "AnimationStart"),
        transitionrun: makePrefixMap("Transition", "TransitionRun"),
        transitionstart: makePrefixMap("Transition", "TransitionStart"),
        transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
        transitionend: makePrefixMap("Transition", "TransitionEnd")
      };
      var prefixedEventNames = {};
      var style = {};
      canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
      function getVendorPrefixedEventName(eventName) {
        if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
        if (!vendorPrefixes[eventName]) return eventName;
        var prefixMap = vendorPrefixes[eventName], styleProp;
        for (styleProp in prefixMap)
          if (prefixMap.hasOwnProperty(styleProp) && styleProp in style)
            return prefixedEventNames[eventName] = prefixMap[styleProp];
        return eventName;
      }
      var ANIMATION_END = getVendorPrefixedEventName("animationend");
      var ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration");
      var ANIMATION_START = getVendorPrefixedEventName("animationstart");
      var TRANSITION_RUN = getVendorPrefixedEventName("transitionrun");
      var TRANSITION_START = getVendorPrefixedEventName("transitionstart");
      var TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel");
      var TRANSITION_END = getVendorPrefixedEventName("transitionend");
      var topLevelEventsToReactNames = /* @__PURE__ */ new Map();
      var simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " "
      );
      simpleEventPluginEvents.push("scrollEnd");
      function registerSimpleEvent(domEventName, reactName) {
        topLevelEventsToReactNames.set(domEventName, reactName);
        registerTwoPhaseEvent(reactName, [domEventName]);
      }
      var globalClientIdCounter$1 = 0;
      function getViewTransitionName(props, instance) {
        if (null != props.name && "auto" !== props.name) return props.name;
        if (null !== instance.autoName) return instance.autoName;
        props = pendingEffectsRoot.identifierPrefix;
        var globalClientId = globalClientIdCounter$1++;
        props = "_" + props + "t_" + globalClientId.toString(32) + "_";
        return instance.autoName = props;
      }
      function getClassNameByType(classByType) {
        if (null == classByType || "string" === typeof classByType)
          return classByType;
        var className = null, activeTypes = pendingTransitionTypes;
        if (null !== activeTypes)
          for (var i = 0; i < activeTypes.length; i++) {
            var match = classByType[activeTypes[i]];
            if (null != match) {
              if ("none" === match) return "none";
              className = null == className ? match : className + (" " + match);
            }
          }
        return null == className ? classByType.default : className;
      }
      function getViewTransitionClassName(defaultClass, eventClass) {
        defaultClass = getClassNameByType(defaultClass);
        eventClass = getClassNameByType(eventClass);
        return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
      }
      var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      };
      var concurrentQueues = [];
      var concurrentQueuesIndex = 0;
      var concurrentlyUpdatedLanes = 0;
      function finishQueueingConcurrentUpdates() {
        for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex; ) {
          var fiber = concurrentQueues[i];
          concurrentQueues[i++] = null;
          var queue = concurrentQueues[i];
          concurrentQueues[i++] = null;
          var update = concurrentQueues[i];
          concurrentQueues[i++] = null;
          var lane = concurrentQueues[i];
          concurrentQueues[i++] = null;
          if (null !== queue && null !== update) {
            var pending = queue.pending;
            null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
            queue.pending = update;
          }
          0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
        }
      }
      function enqueueUpdate$1(fiber, queue, update, lane) {
        concurrentQueues[concurrentQueuesIndex++] = fiber;
        concurrentQueues[concurrentQueuesIndex++] = queue;
        concurrentQueues[concurrentQueuesIndex++] = update;
        concurrentQueues[concurrentQueuesIndex++] = lane;
        concurrentlyUpdatedLanes |= lane;
        fiber.lanes |= lane;
        fiber = fiber.alternate;
        null !== fiber && (fiber.lanes |= lane);
      }
      function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
        enqueueUpdate$1(fiber, queue, update, lane);
        return getRootForUpdatedFiber(fiber);
      }
      function enqueueConcurrentRenderForLane(fiber, lane) {
        enqueueUpdate$1(fiber, null, null, lane);
        return getRootForUpdatedFiber(fiber);
      }
      function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
        sourceFiber.lanes |= lane;
        var alternate = sourceFiber.alternate;
        null !== alternate && (alternate.lanes |= lane);
        for (var isHidden = false, parent = sourceFiber.return; null !== parent; )
          parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = true)), sourceFiber = parent, parent = parent.return;
        return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
      }
      function getRootForUpdatedFiber(sourceFiber) {
        if (50 < nestedUpdateCount)
          throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
        for (var parent = sourceFiber.return; null !== parent; )
          sourceFiber = parent, parent = sourceFiber.return;
        return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
      }
      var emptyContextObject = {};
      function FiberNode(tag, pendingProps, key, mode) {
        this.tag = tag;
        this.key = key;
        this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
        this.index = 0;
        this.refCleanup = this.ref = null;
        this.pendingProps = pendingProps;
        this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
        this.mode = mode;
        this.subtreeFlags = this.flags = 0;
        this.deletions = null;
        this.childLanes = this.lanes = 0;
        this.alternate = null;
      }
      function createFiberImplClass(tag, pendingProps, key, mode) {
        return new FiberNode(tag, pendingProps, key, mode);
      }
      function shouldConstruct(Component) {
        Component = Component.prototype;
        return !(!Component || !Component.isReactComponent);
      }
      function createWorkInProgress(current, pendingProps) {
        var workInProgress2 = current.alternate;
        null === workInProgress2 ? (workInProgress2 = createFiberImplClass(
          current.tag,
          pendingProps,
          current.key,
          current.mode
        ), workInProgress2.elementType = current.elementType, workInProgress2.type = current.type, workInProgress2.stateNode = current.stateNode, workInProgress2.alternate = current, current.alternate = workInProgress2) : (workInProgress2.pendingProps = pendingProps, workInProgress2.type = current.type, workInProgress2.flags = 0, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null);
        workInProgress2.flags = current.flags & 1206910976;
        workInProgress2.childLanes = current.childLanes;
        workInProgress2.lanes = current.lanes;
        workInProgress2.child = current.child;
        workInProgress2.memoizedProps = current.memoizedProps;
        workInProgress2.memoizedState = current.memoizedState;
        workInProgress2.updateQueue = current.updateQueue;
        pendingProps = current.dependencies;
        workInProgress2.dependencies = null === pendingProps ? null : { lanes: pendingProps.lanes, firstContext: pendingProps.firstContext };
        workInProgress2.sibling = current.sibling;
        workInProgress2.index = current.index;
        workInProgress2.ref = current.ref;
        workInProgress2.refCleanup = current.refCleanup;
        return workInProgress2;
      }
      function resetWorkInProgress(workInProgress2, renderLanes2) {
        workInProgress2.flags &= 1206910978;
        var current = workInProgress2.alternate;
        null === current ? (workInProgress2.childLanes = 0, workInProgress2.lanes = renderLanes2, workInProgress2.child = null, workInProgress2.subtreeFlags = 0, workInProgress2.memoizedProps = null, workInProgress2.memoizedState = null, workInProgress2.updateQueue = null, workInProgress2.dependencies = null, workInProgress2.stateNode = null) : (workInProgress2.childLanes = current.childLanes, workInProgress2.lanes = current.lanes, workInProgress2.child = current.child, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null, workInProgress2.memoizedProps = current.memoizedProps, workInProgress2.memoizedState = current.memoizedState, workInProgress2.updateQueue = current.updateQueue, workInProgress2.type = current.type, renderLanes2 = current.dependencies, workInProgress2.dependencies = null === renderLanes2 ? null : {
          lanes: renderLanes2.lanes,
          firstContext: renderLanes2.firstContext
        });
        return workInProgress2;
      }
      function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
        var fiberTag = 0;
        owner = type;
        if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
        else if ("string" === typeof owner)
          fiberTag = isHostHoistableType(
            type,
            pendingProps,
            contextStackCursor.current
          ) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
        else
          a: switch (owner) {
            case REACT_ACTIVITY_TYPE:
              return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
            case REACT_FRAGMENT_TYPE:
              return createFiberFromFragment(pendingProps.children, mode, lanes, key);
            case REACT_STRICT_MODE_TYPE:
              fiberTag = 8;
              mode |= 24;
              break;
            case REACT_PROFILER_TYPE:
              return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
            case REACT_SUSPENSE_TYPE:
              return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
            case REACT_SUSPENSE_LIST_TYPE:
              return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
            case REACT_LEGACY_HIDDEN_TYPE:
            case REACT_VIEW_TRANSITION_TYPE:
              return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
                autoName: null,
                paired: null,
                clones: null,
                ref: null
              }, type;
            default:
              if ("object" === typeof owner && null !== owner)
                switch (owner.$$typeof) {
                  case REACT_CONTEXT_TYPE:
                    fiberTag = 10;
                    break a;
                  case REACT_CONSUMER_TYPE:
                    fiberTag = 9;
                    break a;
                  case REACT_FORWARD_REF_TYPE:
                    fiberTag = 11;
                    break a;
                  case REACT_MEMO_TYPE:
                    fiberTag = 14;
                    break a;
                  case REACT_LAZY_TYPE:
                    fiberTag = 16;
                    owner = null;
                    break a;
                }
              fiberTag = 29;
              pendingProps = Error(
                formatProdErrorMessage(130, null === type ? "null" : typeof type, "")
              );
              owner = null;
          }
        key = createFiberImplClass(fiberTag, pendingProps, key, mode);
        key.elementType = type;
        key.type = owner;
        key.lanes = lanes;
        return key;
      }
      function createFiberFromFragment(elements, mode, lanes, key) {
        elements = createFiberImplClass(7, elements, key, mode);
        elements.lanes = lanes;
        return elements;
      }
      function createFiberFromText(content, mode, lanes) {
        content = createFiberImplClass(6, content, null, mode);
        content.lanes = lanes;
        return content;
      }
      function createFiberFromDehydratedFragment(dehydratedNode) {
        var fiber = createFiberImplClass(18, null, null, 0);
        fiber.stateNode = dehydratedNode;
        return fiber;
      }
      function createFiberFromPortal(portal, mode, lanes) {
        mode = createFiberImplClass(
          4,
          null !== portal.children ? portal.children : [],
          portal.key,
          mode
        );
        mode.lanes = lanes;
        mode.stateNode = {
          containerInfo: portal.containerInfo,
          pendingChildren: null,
          implementation: portal.implementation
        };
        return mode;
      }
      var CapturedStacks = /* @__PURE__ */ new WeakMap();
      function createCapturedValueAtFiber(value, source) {
        if ("object" === typeof value && null !== value) {
          var existing = CapturedStacks.get(value);
          if (void 0 !== existing) return existing;
          source = {
            value,
            source,
            stack: getStackByFiberInDevAndProd(source)
          };
          CapturedStacks.set(value, source);
          return source;
        }
        return {
          value,
          source,
          stack: getStackByFiberInDevAndProd(source)
        };
      }
      var forkStack = [];
      var forkStackIndex = 0;
      var treeForkProvider = null;
      var treeForkCount = 0;
      var idStack = [];
      var idStackIndex = 0;
      var treeContextProvider = null;
      var treeContextId = 1;
      var treeContextOverflow = "";
      function pushTreeFork(workInProgress2, totalChildren) {
        forkStack[forkStackIndex++] = treeForkCount;
        forkStack[forkStackIndex++] = treeForkProvider;
        treeForkProvider = workInProgress2;
        treeForkCount = totalChildren;
      }
      function pushTreeId(workInProgress2, totalChildren, index2) {
        idStack[idStackIndex++] = treeContextId;
        idStack[idStackIndex++] = treeContextOverflow;
        idStack[idStackIndex++] = treeContextProvider;
        treeContextProvider = workInProgress2;
        var baseIdWithLeadingBit = treeContextId;
        workInProgress2 = treeContextOverflow;
        var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
        baseIdWithLeadingBit &= ~(1 << baseLength);
        index2 += 1;
        var length = 32 - clz32(totalChildren) + baseLength;
        if (30 < length) {
          var numberOfOverflowBits = baseLength - baseLength % 5;
          length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
          baseIdWithLeadingBit >>= numberOfOverflowBits;
          baseLength -= numberOfOverflowBits;
          treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index2 << baseLength | baseIdWithLeadingBit;
          treeContextOverflow = length + workInProgress2;
        } else
          treeContextId = 1 << length | index2 << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress2;
      }
      function pushMaterializedTreeId(workInProgress2) {
        null !== workInProgress2.return && (pushTreeFork(workInProgress2, 1), pushTreeId(workInProgress2, 1, 0));
      }
      function popTreeContext(workInProgress2) {
        for (; workInProgress2 === treeForkProvider; )
          treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
        for (; workInProgress2 === treeContextProvider; )
          treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
      }
      function restoreSuspendedTreeContext(workInProgress2, suspendedContext) {
        idStack[idStackIndex++] = treeContextId;
        idStack[idStackIndex++] = treeContextOverflow;
        idStack[idStackIndex++] = treeContextProvider;
        treeContextId = suspendedContext.id;
        treeContextOverflow = suspendedContext.overflow;
        treeContextProvider = workInProgress2;
      }
      var hydrationParentFiber = null;
      var nextHydratableInstance = null;
      var isHydrating = false;
      var hydrationErrors = null;
      var rootOrSingletonContext = false;
      var HydrationMismatchException = Error(formatProdErrorMessage(519));
      function throwOnHydrationMismatch(fiber) {
        var error = Error(
          formatProdErrorMessage(
            418,
            1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML",
            ""
          )
        );
        queueHydrationError(createCapturedValueAtFiber(error, fiber));
        throw HydrationMismatchException;
      }
      function prepareToHydrateHostInstance(fiber) {
        var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
        instance[internalInstanceKey] = fiber;
        instance[internalPropsKey] = props;
        switch (type) {
          case "dialog":
            listenToNonDelegatedEvent("cancel", instance);
            listenToNonDelegatedEvent("close", instance);
            break;
          case "iframe":
          case "object":
          case "embed":
            listenToNonDelegatedEvent("load", instance);
            break;
          case "video":
          case "audio":
            for (type = 0; type < mediaEventTypes.length; type++)
              listenToNonDelegatedEvent(mediaEventTypes[type], instance);
            break;
          case "source":
            listenToNonDelegatedEvent("error", instance);
            break;
          case "img":
          case "image":
          case "link":
            listenToNonDelegatedEvent("error", instance);
            listenToNonDelegatedEvent("load", instance);
            break;
          case "details":
            listenToNonDelegatedEvent("toggle", instance);
            break;
          case "input":
            listenToNonDelegatedEvent("invalid", instance);
            initInput(
              instance,
              props.value,
              props.defaultValue,
              props.checked,
              props.defaultChecked,
              props.type,
              props.name,
              true
            );
            break;
          case "select":
            listenToNonDelegatedEvent("invalid", instance);
            break;
          case "textarea":
            listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
        }
        type = props.children;
        "string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || true === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = true) : instance = false;
        instance || throwOnHydrationMismatch(fiber, true);
      }
      function popToNextHostParent(fiber) {
        for (hydrationParentFiber = fiber.return; hydrationParentFiber; )
          switch (hydrationParentFiber.tag) {
            case 5:
            case 31:
            case 13:
              rootOrSingletonContext = false;
              return;
            case 27:
            case 3:
              rootOrSingletonContext = true;
              return;
            default:
              hydrationParentFiber = hydrationParentFiber.return;
          }
      }
      function popHydrationState(fiber) {
        if (fiber !== hydrationParentFiber) return false;
        if (!isHydrating) return popToNextHostParent(fiber), isHydrating = true, false;
        var tag = fiber.tag, JSCompiler_temp;
        if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
          if (JSCompiler_temp = 5 === tag)
            JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
          JSCompiler_temp = !JSCompiler_temp;
        }
        JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
        popToNextHostParent(fiber);
        if (13 === tag) {
          fiber = fiber.memoizedState;
          fiber = null !== fiber ? fiber.dehydrated : null;
          if (!fiber) throw Error(formatProdErrorMessage(317));
          nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
        } else if (31 === tag) {
          fiber = fiber.memoizedState;
          fiber = null !== fiber ? fiber.dehydrated : null;
          if (!fiber) throw Error(formatProdErrorMessage(317));
          nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
        } else
          27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
        return true;
      }
      function resetHydrationState() {
        nextHydratableInstance = hydrationParentFiber = null;
        isHydrating = false;
      }
      function upgradeHydrationErrorsToRecoverable() {
        var queuedErrors = hydrationErrors;
        null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(
          workInProgressRootRecoverableErrors,
          queuedErrors
        ), hydrationErrors = null);
        return queuedErrors;
      }
      function queueHydrationError(error) {
        null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
      }
      var valueCursor = createCursor(null);
      var currentlyRenderingFiber$1 = null;
      var lastContextDependency = null;
      function pushProvider(providerFiber, context, nextValue) {
        push2(valueCursor, context._currentValue);
        context._currentValue = nextValue;
      }
      function popProvider(context) {
        context._currentValue = valueCursor.current;
        pop(valueCursor);
      }
      function scheduleContextWorkOnParentPath(parent, renderLanes2, propagationRoot) {
        for (; null !== parent; ) {
          var alternate = parent.alternate;
          (parent.childLanes & renderLanes2) !== renderLanes2 ? (parent.childLanes |= renderLanes2, null !== alternate && (alternate.childLanes |= renderLanes2)) : null !== alternate && (alternate.childLanes & renderLanes2) !== renderLanes2 && (alternate.childLanes |= renderLanes2);
          if (parent === propagationRoot) break;
          parent = parent.return;
        }
      }
      function propagateContextChanges(workInProgress2, contexts, renderLanes2, forcePropagateEntireTree) {
        var fiber = workInProgress2.child;
        null !== fiber && (fiber.return = workInProgress2);
        for (; null !== fiber; ) {
          var list = fiber.dependencies;
          if (null !== list) {
            var nextFiber = fiber.child;
            list = list.firstContext;
            a: for (; null !== list; ) {
              var dependency = list;
              list = fiber;
              for (var i = 0; i < contexts.length; i++)
                if (dependency.context === contexts[i]) {
                  list.lanes |= renderLanes2;
                  dependency = list.alternate;
                  null !== dependency && (dependency.lanes |= renderLanes2);
                  scheduleContextWorkOnParentPath(
                    list.return,
                    renderLanes2,
                    workInProgress2
                  );
                  forcePropagateEntireTree || (nextFiber = null);
                  break a;
                }
              list = dependency.next;
            }
          } else if (18 === fiber.tag) {
            nextFiber = fiber.return;
            if (null === nextFiber) throw Error(formatProdErrorMessage(341));
            nextFiber.lanes |= renderLanes2;
            list = nextFiber.alternate;
            null !== list && (list.lanes |= renderLanes2);
            scheduleContextWorkOnParentPath(nextFiber, renderLanes2, workInProgress2);
            nextFiber = null;
          } else
            13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes2, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes2), scheduleContextWorkOnParentPath(
              fiber.return,
              renderLanes2,
              workInProgress2
            ), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
          if (null !== nextFiber) nextFiber.return = fiber;
          else
            for (nextFiber = fiber; null !== nextFiber; ) {
              if (nextFiber === workInProgress2) {
                nextFiber = null;
                break;
              }
              fiber = nextFiber.sibling;
              if (null !== fiber) {
                fiber.return = nextFiber.return;
                nextFiber = fiber;
                break;
              }
              nextFiber = nextFiber.return;
            }
          fiber = nextFiber;
        }
      }
      function propagateParentContextChanges(current, workInProgress2, renderLanes2, forcePropagateEntireTree) {
        current = null;
        for (var parent = workInProgress2, isInsidePropagationBailout = false; null !== parent; ) {
          if (!isInsidePropagationBailout) {
            if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = true;
            else if (0 !== (parent.flags & 262144)) break;
          }
          if (10 === parent.tag) {
            var currentParent = parent.alternate;
            if (null === currentParent) throw Error(formatProdErrorMessage(387));
            currentParent = currentParent.memoizedProps;
            if (null !== currentParent) {
              var context = parent.type;
              objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
            }
          } else if (parent === hostTransitionProviderCursor.current) {
            currentParent = parent.alternate;
            if (null === currentParent) throw Error(formatProdErrorMessage(387));
            currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
          }
          parent = parent.return;
        }
        null !== current && propagateContextChanges(
          workInProgress2,
          current,
          renderLanes2,
          forcePropagateEntireTree
        );
        workInProgress2.flags |= 262144;
        return null !== current;
      }
      function checkIfContextChanged(currentDependencies) {
        for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies; ) {
          if (!objectIs(
            currentDependencies.context._currentValue,
            currentDependencies.memoizedValue
          ))
            return true;
          currentDependencies = currentDependencies.next;
        }
        return false;
      }
      function prepareToReadContext(workInProgress2) {
        currentlyRenderingFiber$1 = workInProgress2;
        lastContextDependency = null;
        workInProgress2 = workInProgress2.dependencies;
        null !== workInProgress2 && (workInProgress2.firstContext = null);
      }
      function readContext(context) {
        return readContextForConsumer(currentlyRenderingFiber$1, context);
      }
      function readContextDuringReconciliation(consumer, context) {
        null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
        return readContextForConsumer(consumer, context);
      }
      function readContextForConsumer(consumer, context) {
        var value = context._currentValue;
        context = { context, memoizedValue: value, next: null };
        if (null === lastContextDependency) {
          if (null === consumer) throw Error(formatProdErrorMessage(308));
          lastContextDependency = context;
          consumer.dependencies = { lanes: 0, firstContext: context };
          consumer.flags |= 524288;
        } else lastContextDependency = lastContextDependency.next = context;
        return value;
      }
      var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
        var listeners = [], signal = this.signal = {
          aborted: false,
          addEventListener: function(type, listener) {
            listeners.push(listener);
          }
        };
        this.abort = function() {
          signal.aborted = true;
          listeners.forEach(function(listener) {
            return listener();
          });
        };
      };
      var scheduleCallback$2 = Scheduler.unstable_scheduleCallback;
      var NormalPriority = Scheduler.unstable_NormalPriority;
      var CacheContext = {
        $$typeof: REACT_CONTEXT_TYPE,
        Consumer: null,
        Provider: null,
        _currentValue: null,
        _currentValue2: null,
        _threadCount: 0
      };
      function createCache() {
        return {
          controller: new AbortControllerLocal(),
          data: /* @__PURE__ */ new Map(),
          refCount: 0
        };
      }
      function releaseCache(cache) {
        cache.refCount--;
        0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
          cache.controller.abort();
        });
      }
      function queueTransitionTypes(root2, transitionTypes) {
        if (0 !== (root2.pendingLanes & 4194048)) {
          var queued = root2.transitionTypes;
          null === queued && (queued = root2.transitionTypes = []);
          for (root2 = 0; root2 < transitionTypes.length; root2++) {
            var transitionType = transitionTypes[root2];
            -1 === queued.indexOf(transitionType) && queued.push(transitionType);
          }
        }
      }
      var entangledTransitionTypes = null;
      function claimQueuedTransitionTypes(root2) {
        var claimed = root2.transitionTypes;
        root2.transitionTypes = null;
        return claimed;
      }
      var currentEntangledListeners = null;
      var currentEntangledPendingCount = 0;
      var currentEntangledLane = 0;
      var currentEntangledActionThenable = null;
      function entangleAsyncAction(transition2, thenable) {
        if (null === currentEntangledListeners) {
          var entangledListeners = currentEntangledListeners = [];
          currentEntangledPendingCount = 0;
          currentEntangledLane = requestTransitionLane();
          currentEntangledActionThenable = {
            status: "pending",
            value: void 0,
            then: function(resolve) {
              entangledListeners.push(resolve);
            }
          };
        }
        currentEntangledPendingCount++;
        thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
        return thenable;
      }
      function pingEngtangledActionScope() {
        if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
          null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
          var listeners = currentEntangledListeners;
          currentEntangledListeners = null;
          currentEntangledLane = 0;
          currentEntangledActionThenable = null;
          for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
        }
      }
      function chainThenableValue(thenable, result) {
        var listeners = [], thenableWithOverride = {
          status: "pending",
          value: null,
          reason: null,
          then: function(resolve) {
            listeners.push(resolve);
          }
        };
        thenable.then(
          function() {
            thenableWithOverride.status = "fulfilled";
            thenableWithOverride.value = result;
            for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
          },
          function(error) {
            thenableWithOverride.status = "rejected";
            thenableWithOverride.reason = error;
            for (error = 0; error < listeners.length; error++)
              (0, listeners[error])(void 0);
          }
        );
        return thenableWithOverride;
      }
      var prevOnStartTransitionFinish = ReactSharedInternals.S;
      ReactSharedInternals.S = function(transition2, returnValue) {
        globalMostRecentTransitionTime = now();
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition2, returnValue);
        if (null !== entangledTransitionTypes)
          for (var root$28 = firstScheduledRoot; null !== root$28; )
            queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
        root$28 = transition2.types;
        if (null !== root$28) {
          for (var root$29 = firstScheduledRoot; null !== root$29; )
            queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
          if (0 !== currentEntangledLane) {
            root$29 = entangledTransitionTypes;
            null === root$29 && (root$29 = entangledTransitionTypes = []);
            for (var i = 0; i < root$28.length; i++) {
              var transitionType = root$28[i];
              -1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
            }
          }
        }
        null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition2, returnValue);
      };
      var resumedCache = createCursor(null);
      function peekCacheFromPool() {
        var cacheResumedFromPreviousRender = resumedCache.current;
        return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
      }
      function pushTransition(offscreenWorkInProgress, prevCachePool) {
        null === prevCachePool ? push2(resumedCache, resumedCache.current) : push2(resumedCache, prevCachePool.pool);
      }
      function getSuspendedCache() {
        var cacheFromPool = peekCacheFromPool();
        return null === cacheFromPool ? null : { parent: CacheContext._currentValue, pool: cacheFromPool };
      }
      var SuspenseException = Error(formatProdErrorMessage(460));
      var SuspenseyCommitException = Error(formatProdErrorMessage(474));
      var SuspenseActionException = Error(formatProdErrorMessage(542));
      var noopSuspenseyCommitThenable = { then: function() {
      } };
      function isThenableResolved(thenable) {
        thenable = thenable.status;
        return "fulfilled" === thenable || "rejected" === thenable;
      }
      function trackUsedThenable(thenableState2, thenable, index2) {
        index2 = thenableState2[index2];
        void 0 === index2 ? thenableState2.push(thenable) : index2 !== thenable && (thenable.then(noop$1, noop$1), thenable = index2);
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            thenableState2 = thenable.reason;
            checkIfUseWrappedInAsyncCatch(thenableState2);
            if (void 0 === thenableState2 && !("reason" in thenable))
              throw Error(formatProdErrorMessage(600));
            throw thenableState2;
          default:
            if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
            else {
              thenableState2 = workInProgressRoot;
              if (null !== thenableState2 && 100 < thenableState2.shellSuspendCounter)
                throw Error(formatProdErrorMessage(482));
              thenableState2 = thenable;
              thenableState2.status = "pending";
              thenableState2.then(
                function(fulfilledValue) {
                  if ("pending" === thenable.status) {
                    var fulfilledThenable = thenable;
                    fulfilledThenable.status = "fulfilled";
                    fulfilledThenable.value = fulfilledValue;
                  }
                },
                function(error) {
                  if ("pending" === thenable.status) {
                    var rejectedThenable = thenable;
                    rejectedThenable.status = "rejected";
                    rejectedThenable.reason = error;
                  }
                }
              );
            }
            switch (thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenableState2 = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState2), thenableState2;
            }
            suspendedThenable = thenable;
            throw SuspenseException;
        }
      }
      function resolveLazy(lazyType) {
        try {
          var init = lazyType._init;
          return init(lazyType._payload);
        } catch (x) {
          if (null !== x && "object" === typeof x && "function" === typeof x.then)
            throw suspendedThenable = x, SuspenseException;
          throw x;
        }
      }
      var suspendedThenable = null;
      function getSuspendedThenable() {
        if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
        var thenable = suspendedThenable;
        suspendedThenable = null;
        return thenable;
      }
      function checkIfUseWrappedInAsyncCatch(rejectedReason) {
        if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException)
          throw Error(formatProdErrorMessage(483));
      }
      var thenableState$1 = null;
      var thenableIndexCounter$1 = 0;
      function unwrapThenable(thenable) {
        var index2 = thenableIndexCounter$1;
        thenableIndexCounter$1 += 1;
        null === thenableState$1 && (thenableState$1 = []);
        return trackUsedThenable(thenableState$1, thenable, index2);
      }
      function coerceRef(workInProgress2, element) {
        element = element.props.ref;
        workInProgress2.ref = void 0 !== element ? element : null;
      }
      function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
        if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE)
          throw Error(formatProdErrorMessage(525));
        returnFiber = Object.prototype.toString.call(newChild);
        throw Error(
          formatProdErrorMessage(
            31,
            "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber
          )
        );
      }
      function createChildReconciler(shouldTrackSideEffects) {
        function deleteChild(returnFiber, childToDelete) {
          if (shouldTrackSideEffects) {
            var deletions = returnFiber.deletions;
            null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
          }
        }
        function deleteRemainingChildren(returnFiber, currentFirstChild) {
          if (!shouldTrackSideEffects) return null;
          for (; null !== currentFirstChild; )
            deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
          return null;
        }
        function mapRemainingChildren(currentFirstChild) {
          for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild; )
            null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
          return existingChildren;
        }
        function useFiber(fiber, pendingProps) {
          fiber = createWorkInProgress(fiber, pendingProps);
          fiber.index = 0;
          fiber.sibling = null;
          return fiber;
        }
        function placeChild(newFiber, lastPlacedIndex, newIndex) {
          newFiber.index = newIndex;
          if (!shouldTrackSideEffects)
            return newFiber.flags |= 1048576, lastPlacedIndex;
          newIndex = newFiber.alternate;
          if (null !== newIndex)
            return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
          newFiber.flags |= 134217730;
          return lastPlacedIndex;
        }
        function placeSingleChild(newFiber) {
          shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 134217730);
          return newFiber;
        }
        function updateTextNode(returnFiber, current, textContent, lanes) {
          if (null === current || 6 !== current.tag)
            return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
          current = useFiber(current, textContent);
          current.return = returnFiber;
          return current;
        }
        function updateElement(returnFiber, current, element, lanes) {
          var elementType = element.type;
          if (elementType === REACT_FRAGMENT_TYPE)
            return returnFiber = updateFragment(
              returnFiber,
              current,
              element.props.children,
              lanes,
              element.key
            ), coerceRef(returnFiber, element), returnFiber;
          if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type))
            return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
          current = createFiberFromTypeAndProps(
            element.type,
            element.key,
            element.props,
            null,
            returnFiber.mode,
            lanes
          );
          coerceRef(current, element);
          current.return = returnFiber;
          return current;
        }
        function updatePortal(returnFiber, current, portal, lanes) {
          if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation)
            return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
          current = useFiber(current, portal.children || []);
          current.return = returnFiber;
          return current;
        }
        function updateFragment(returnFiber, current, fragment, lanes, key) {
          if (null === current || 7 !== current.tag)
            return current = createFiberFromFragment(
              fragment,
              returnFiber.mode,
              lanes,
              key
            ), current.return = returnFiber, current;
          current = useFiber(current, fragment);
          current.return = returnFiber;
          return current;
        }
        function createChild(returnFiber, newChild, lanes) {
          if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
            return newChild = createFiberFromText(
              "" + newChild,
              returnFiber.mode,
              lanes
            ), newChild.return = returnFiber, newChild;
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                return lanes = createFiberFromTypeAndProps(
                  newChild.type,
                  newChild.key,
                  newChild.props,
                  null,
                  returnFiber.mode,
                  lanes
                ), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
              case REACT_PORTAL_TYPE:
                return newChild = createFiberFromPortal(
                  newChild,
                  returnFiber.mode,
                  lanes
                ), newChild.return = returnFiber, newChild;
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
            }
            if (isArrayImpl(newChild) || getIteratorFn(newChild))
              return newChild = createFiberFromFragment(
                newChild,
                returnFiber.mode,
                lanes,
                null
              ), newChild.return = returnFiber, newChild;
            if ("function" === typeof newChild.then)
              return createChild(returnFiber, unwrapThenable(newChild), lanes);
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return createChild(
                returnFiber,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return null;
        }
        function updateSlot(returnFiber, oldFiber, newChild, lanes) {
          var key = null !== oldFiber ? oldFiber.key : null;
          if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
            return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
              case REACT_PORTAL_TYPE:
                return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
            }
            if (isArrayImpl(newChild) || getIteratorFn(newChild))
              return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
            if ("function" === typeof newChild.then)
              return updateSlot(
                returnFiber,
                oldFiber,
                unwrapThenable(newChild),
                lanes
              );
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return updateSlot(
                returnFiber,
                oldFiber,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return null;
        }
        function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
          if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
            return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                return existingChildren = existingChildren.get(
                  null === newChild.key ? newIdx : newChild.key
                ) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
              case REACT_PORTAL_TYPE:
                return existingChildren = existingChildren.get(
                  null === newChild.key ? newIdx : newChild.key
                ) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), updateFromMap(
                  existingChildren,
                  returnFiber,
                  newIdx,
                  newChild,
                  lanes
                );
            }
            if (isArrayImpl(newChild) || getIteratorFn(newChild))
              return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
            if ("function" === typeof newChild.then)
              return updateFromMap(
                existingChildren,
                returnFiber,
                newIdx,
                unwrapThenable(newChild),
                lanes
              );
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return updateFromMap(
                existingChildren,
                returnFiber,
                newIdx,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return null;
        }
        function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
          for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
            oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
            var newFiber = updateSlot(
              returnFiber,
              oldFiber,
              newChildren[newIdx],
              lanes
            );
            if (null === newFiber) {
              null === oldFiber && (oldFiber = nextOldFiber);
              break;
            }
            shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
            currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
            null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
            previousNewFiber = newFiber;
            oldFiber = nextOldFiber;
          }
          if (newIdx === newChildren.length)
            return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
          if (null === oldFiber) {
            for (; newIdx < newChildren.length; newIdx++)
              oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(
                oldFiber,
                currentFirstChild,
                newIdx
              ), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
            isHydrating && pushTreeFork(returnFiber, newIdx);
            return resultingFirstChild;
          }
          for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++)
            nextOldFiber = updateFromMap(
              oldFiber,
              returnFiber,
              newIdx,
              newChildren[newIdx],
              lanes
            ), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(
              nextOldFiber,
              currentFirstChild,
              newIdx
            ), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
          shouldTrackSideEffects && oldFiber.forEach(function(child) {
            return deleteChild(returnFiber, child);
          });
          isHydrating && pushTreeFork(returnFiber, newIdx);
          return resultingFirstChild;
        }
        function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
          if (null == newChildren) throw Error(formatProdErrorMessage(151));
          for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
            oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
            var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
            if (null === newFiber) {
              null === oldFiber && (oldFiber = nextOldFiber);
              break;
            }
            shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
            currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
            null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
            previousNewFiber = newFiber;
            oldFiber = nextOldFiber;
          }
          if (step.done)
            return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
          if (null === oldFiber) {
            for (; !step.done; newIdx++, step = newChildren.next())
              step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
            isHydrating && pushTreeFork(returnFiber, newIdx);
            return resultingFirstChild;
          }
          for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next())
            step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(
              null === nextOldFiber.key ? newIdx : nextOldFiber.key
            )), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
          shouldTrackSideEffects && oldFiber.forEach(function(child) {
            return deleteChild(returnFiber, child);
          });
          isHydrating && pushTreeFork(returnFiber, newIdx);
          return resultingFirstChild;
        }
        function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
          "object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                a: {
                  for (var key = newChild.key; null !== currentFirstChild; ) {
                    if (currentFirstChild.key === key) {
                      key = newChild.type;
                      if (key === REACT_FRAGMENT_TYPE) {
                        if (7 === currentFirstChild.tag) {
                          deleteRemainingChildren(
                            returnFiber,
                            currentFirstChild.sibling
                          );
                          lanes = useFiber(
                            currentFirstChild,
                            newChild.props.children
                          );
                          coerceRef(lanes, newChild);
                          lanes.return = returnFiber;
                          returnFiber = lanes;
                          break a;
                        }
                      } else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
                        deleteRemainingChildren(
                          returnFiber,
                          currentFirstChild.sibling
                        );
                        lanes = useFiber(currentFirstChild, newChild.props);
                        coerceRef(lanes, newChild);
                        lanes.return = returnFiber;
                        returnFiber = lanes;
                        break a;
                      }
                      deleteRemainingChildren(returnFiber, currentFirstChild);
                      break;
                    } else deleteChild(returnFiber, currentFirstChild);
                    currentFirstChild = currentFirstChild.sibling;
                  }
                  newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(
                    newChild.props.children,
                    returnFiber.mode,
                    lanes,
                    newChild.key
                  ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(
                    newChild.type,
                    newChild.key,
                    newChild.props,
                    null,
                    returnFiber.mode,
                    lanes
                  ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
                }
                return placeSingleChild(returnFiber);
              case REACT_PORTAL_TYPE:
                a: {
                  for (key = newChild.key; null !== currentFirstChild; ) {
                    if (currentFirstChild.key === key)
                      if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
                        deleteRemainingChildren(
                          returnFiber,
                          currentFirstChild.sibling
                        );
                        lanes = useFiber(currentFirstChild, newChild.children || []);
                        lanes.return = returnFiber;
                        returnFiber = lanes;
                        break a;
                      } else {
                        deleteRemainingChildren(returnFiber, currentFirstChild);
                        break;
                      }
                    else deleteChild(returnFiber, currentFirstChild);
                    currentFirstChild = currentFirstChild.sibling;
                  }
                  lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
                  lanes.return = returnFiber;
                  returnFiber = lanes;
                }
                return placeSingleChild(returnFiber);
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), reconcileChildFibersImpl(
                  returnFiber,
                  currentFirstChild,
                  newChild,
                  lanes
                );
            }
            if (isArrayImpl(newChild))
              return reconcileChildrenArray(
                returnFiber,
                currentFirstChild,
                newChild,
                lanes
              );
            if (getIteratorFn(newChild)) {
              key = getIteratorFn(newChild);
              if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
              newChild = key.call(newChild);
              return reconcileChildrenIterator(
                returnFiber,
                currentFirstChild,
                newChild,
                lanes
              );
            }
            if ("function" === typeof newChild.then)
              return reconcileChildFibersImpl(
                returnFiber,
                currentFirstChild,
                unwrapThenable(newChild),
                lanes
              );
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return reconcileChildFibersImpl(
                returnFiber,
                currentFirstChild,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
        }
        return function(returnFiber, currentFirstChild, newChild, lanes) {
          try {
            thenableIndexCounter$1 = 0;
            var firstChildFiber = reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            );
            thenableState$1 = null;
            return firstChildFiber;
          } catch (x) {
            if (x === SuspenseException || x === SuspenseActionException) throw x;
            var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
            fiber.lanes = lanes;
            fiber.return = returnFiber;
            return fiber;
          } finally {
          }
        };
      }
      var reconcileChildFibers = createChildReconciler(true);
      var mountChildFibers = createChildReconciler(false);
      var hasForceUpdate = false;
      function initializeUpdateQueue(fiber) {
        fiber.updateQueue = {
          baseState: fiber.memoizedState,
          firstBaseUpdate: null,
          lastBaseUpdate: null,
          shared: { pending: null, lanes: 0, hiddenCallbacks: null },
          callbacks: null
        };
      }
      function cloneUpdateQueue(current, workInProgress2) {
        current = current.updateQueue;
        workInProgress2.updateQueue === current && (workInProgress2.updateQueue = {
          baseState: current.baseState,
          firstBaseUpdate: current.firstBaseUpdate,
          lastBaseUpdate: current.lastBaseUpdate,
          shared: current.shared,
          callbacks: null
        });
      }
      function createUpdate(lane) {
        return { lane, tag: 0, payload: null, callback: null, next: null };
      }
      function enqueueUpdate(fiber, update, lane) {
        var updateQueue = fiber.updateQueue;
        if (null === updateQueue) return null;
        updateQueue = updateQueue.shared;
        if (0 !== (executionContext & 2)) {
          var pending = updateQueue.pending;
          null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
          updateQueue.pending = update;
          update = getRootForUpdatedFiber(fiber);
          markUpdateLaneFromFiberToRoot(fiber, null, lane);
          return update;
        }
        enqueueUpdate$1(fiber, updateQueue, update, lane);
        return getRootForUpdatedFiber(fiber);
      }
      function entangleTransitions(root2, fiber, lane) {
        fiber = fiber.updateQueue;
        if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
          var queueLanes = fiber.lanes;
          queueLanes &= root2.pendingLanes;
          lane |= queueLanes;
          fiber.lanes = lane;
          markRootEntangled(root2, lane);
        }
      }
      function enqueueCapturedUpdate(workInProgress2, capturedUpdate) {
        var queue = workInProgress2.updateQueue, current = workInProgress2.alternate;
        if (null !== current && (current = current.updateQueue, queue === current)) {
          var newFirst = null, newLast = null;
          queue = queue.firstBaseUpdate;
          if (null !== queue) {
            do {
              var clone = {
                lane: queue.lane,
                tag: queue.tag,
                payload: queue.payload,
                callback: null,
                next: null
              };
              null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
              queue = queue.next;
            } while (null !== queue);
            null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
          } else newFirst = newLast = capturedUpdate;
          queue = {
            baseState: current.baseState,
            firstBaseUpdate: newFirst,
            lastBaseUpdate: newLast,
            shared: current.shared,
            callbacks: current.callbacks
          };
          workInProgress2.updateQueue = queue;
          return;
        }
        workInProgress2 = queue.lastBaseUpdate;
        null === workInProgress2 ? queue.firstBaseUpdate = capturedUpdate : workInProgress2.next = capturedUpdate;
        queue.lastBaseUpdate = capturedUpdate;
      }
      var didReadFromEntangledAsyncAction = false;
      function suspendIfUpdateReadFromEntangledAsyncAction() {
        if (didReadFromEntangledAsyncAction) {
          var entangledActionThenable = currentEntangledActionThenable;
          if (null !== entangledActionThenable) throw entangledActionThenable;
        }
      }
      function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes2) {
        didReadFromEntangledAsyncAction = false;
        var queue = workInProgress$jscomp$0.updateQueue;
        hasForceUpdate = false;
        var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
        if (null !== pendingQueue) {
          queue.shared.pending = null;
          var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
          lastPendingUpdate.next = null;
          null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
          lastBaseUpdate = lastPendingUpdate;
          var current = workInProgress$jscomp$0.alternate;
          null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
        }
        if (null !== firstBaseUpdate) {
          var newState = queue.baseState;
          lastBaseUpdate = 0;
          current = firstPendingUpdate = lastPendingUpdate = null;
          pendingQueue = firstBaseUpdate;
          do {
            var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
            if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes2 & updateLane) === updateLane) {
              0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = true);
              null !== current && (current = current.next = {
                lane: 0,
                tag: pendingQueue.tag,
                payload: pendingQueue.payload,
                callback: null,
                next: null
              });
              a: {
                var workInProgress2 = workInProgress$jscomp$0, update = pendingQueue;
                updateLane = props;
                var instance = instance$jscomp$0;
                switch (update.tag) {
                  case 1:
                    workInProgress2 = update.payload;
                    if ("function" === typeof workInProgress2) {
                      newState = workInProgress2.call(instance, newState, updateLane);
                      break a;
                    }
                    newState = workInProgress2;
                    break a;
                  case 3:
                    workInProgress2.flags = workInProgress2.flags & -65537 | 128;
                  case 0:
                    workInProgress2 = update.payload;
                    updateLane = "function" === typeof workInProgress2 ? workInProgress2.call(instance, newState, updateLane) : workInProgress2;
                    if (null === updateLane || void 0 === updateLane) break a;
                    newState = assign({}, newState, updateLane);
                    break a;
                  case 2:
                    hasForceUpdate = true;
                }
              }
              updateLane = pendingQueue.callback;
              null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
            } else
              isHiddenUpdate = {
                lane: updateLane,
                tag: pendingQueue.tag,
                payload: pendingQueue.payload,
                callback: pendingQueue.callback,
                next: null
              }, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
            pendingQueue = pendingQueue.next;
            if (null === pendingQueue)
              if (pendingQueue = queue.shared.pending, null === pendingQueue)
                break;
              else
                isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
          } while (1);
          null === current && (lastPendingUpdate = newState);
          queue.baseState = lastPendingUpdate;
          queue.firstBaseUpdate = firstPendingUpdate;
          queue.lastBaseUpdate = current;
          null === firstBaseUpdate && (queue.shared.lanes = 0);
          workInProgressRootSkippedLanes |= lastBaseUpdate;
          workInProgress$jscomp$0.lanes = lastBaseUpdate;
          workInProgress$jscomp$0.memoizedState = newState;
        }
      }
      function callCallback(callback, context) {
        if ("function" !== typeof callback)
          throw Error(formatProdErrorMessage(191, callback));
        callback.call(context);
      }
      function commitCallbacks(updateQueue, context) {
        var callbacks = updateQueue.callbacks;
        if (null !== callbacks)
          for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++)
            callCallback(callbacks[updateQueue], context);
      }
      var currentTreeHiddenStackCursor = createCursor(null);
      var prevEntangledRenderLanesCursor = createCursor(0);
      function pushHiddenContext(fiber, context) {
        fiber = entangledRenderLanes;
        push2(prevEntangledRenderLanesCursor, fiber);
        push2(currentTreeHiddenStackCursor, context);
        entangledRenderLanes = fiber | context.baseLanes;
      }
      function reuseHiddenContextOnStack() {
        push2(prevEntangledRenderLanesCursor, entangledRenderLanes);
        push2(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
      }
      function popHiddenContext() {
        entangledRenderLanes = prevEntangledRenderLanesCursor.current;
        pop(currentTreeHiddenStackCursor);
        pop(prevEntangledRenderLanesCursor);
      }
      var suspenseHandlerStackCursor = createCursor(null);
      var shellBoundary = null;
      function pushPrimaryTreeSuspenseHandler(handler) {
        var current = handler.alternate;
        push2(suspenseStackCursor, suspenseStackCursor.current & 1);
        push2(suspenseHandlerStackCursor, handler);
        null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
      }
      function pushDehydratedActivitySuspenseHandler(fiber) {
        push2(suspenseStackCursor, suspenseStackCursor.current);
        push2(suspenseHandlerStackCursor, fiber);
        null === shellBoundary && (shellBoundary = fiber);
      }
      function pushOffscreenSuspenseHandler(fiber) {
        22 === fiber.tag ? (push2(suspenseStackCursor, suspenseStackCursor.current), push2(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
      }
      function reuseSuspenseHandlerOnStack() {
        push2(suspenseStackCursor, suspenseStackCursor.current);
        push2(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
      }
      function popSuspenseHandler(fiber) {
        pop(suspenseHandlerStackCursor);
        shellBoundary === fiber && (shellBoundary = null);
        pop(suspenseStackCursor);
      }
      var suspenseStackCursor = createCursor(0);
      function pushSuspenseListContext(fiber, newContext) {
        push2(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
        push2(suspenseStackCursor, newContext);
      }
      function popSuspenseListContext(fiber) {
        pop(suspenseStackCursor);
        pop(suspenseHandlerStackCursor);
        shellBoundary === fiber && (shellBoundary = null);
      }
      function findFirstSuspended(row) {
        for (var node = row; null !== node; ) {
          if (13 === node.tag) {
            var state = node.memoizedState;
            if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state)))
              return node;
          } else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
            if (0 !== (node.flags & 128)) return node;
          } else if (null !== node.child) {
            node.child.return = node;
            node = node.child;
            continue;
          }
          if (node === row) break;
          for (; null === node.sibling; ) {
            if (null === node.return || node.return === row) return null;
            node = node.return;
          }
          node.sibling.return = node.return;
          node = node.sibling;
        }
        return null;
      }
      var renderLanes = 0;
      var currentlyRenderingFiber = null;
      var currentHook = null;
      var workInProgressHook = null;
      var didScheduleRenderPhaseUpdate = false;
      var didScheduleRenderPhaseUpdateDuringThisPass = false;
      var shouldDoubleInvokeUserFnsInHooksDEV = false;
      var localIdCounter = 0;
      var thenableIndexCounter = 0;
      var thenableState = null;
      var globalClientIdCounter = 0;
      function throwInvalidHookError() {
        throw Error(formatProdErrorMessage(321));
      }
      function areHookInputsEqual(nextDeps, prevDeps) {
        if (null === prevDeps) return false;
        for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++)
          if (!objectIs(nextDeps[i], prevDeps[i])) return false;
        return true;
      }
      function renderWithHooks(current, workInProgress2, Component, props, secondArg, nextRenderLanes) {
        renderLanes = nextRenderLanes;
        currentlyRenderingFiber = workInProgress2;
        workInProgress2.memoizedState = null;
        workInProgress2.updateQueue = null;
        workInProgress2.lanes = 0;
        ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
        shouldDoubleInvokeUserFnsInHooksDEV = false;
        nextRenderLanes = Component(props, secondArg);
        shouldDoubleInvokeUserFnsInHooksDEV = false;
        didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(
          workInProgress2,
          Component,
          props,
          secondArg
        ));
        finishRenderingHooks(current);
        return nextRenderLanes;
      }
      function finishRenderingHooks(current) {
        ReactSharedInternals.H = ContextOnlyDispatcher;
        var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
        renderLanes = 0;
        workInProgressHook = currentHook = currentlyRenderingFiber = null;
        didScheduleRenderPhaseUpdate = false;
        thenableIndexCounter = 0;
        thenableState = null;
        if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
        null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = true));
      }
      function renderWithHooksAgain(workInProgress2, Component, props, secondArg) {
        currentlyRenderingFiber = workInProgress2;
        var numberOfReRenders = 0;
        do {
          didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
          thenableIndexCounter = 0;
          didScheduleRenderPhaseUpdateDuringThisPass = false;
          if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
          numberOfReRenders += 1;
          workInProgressHook = currentHook = null;
          if (null != workInProgress2.updateQueue) {
            var children = workInProgress2.updateQueue;
            children.lastEffect = null;
            children.events = null;
            children.stores = null;
            null != children.memoCache && (children.memoCache.index = 0);
          }
          ReactSharedInternals.H = HooksDispatcherOnRerender;
          children = Component(props, secondArg);
        } while (didScheduleRenderPhaseUpdateDuringThisPass);
        return children;
      }
      function TransitionAwareHostComponent() {
        var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
        maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
        dispatcher = dispatcher.useState()[0];
        (null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
        return maybeThenable;
      }
      function checkDidRenderIdHook() {
        var didRenderIdHook = 0 !== localIdCounter;
        localIdCounter = 0;
        return didRenderIdHook;
      }
      function bailoutHooks(current, workInProgress2, lanes) {
        workInProgress2.updateQueue = current.updateQueue;
        workInProgress2.flags &= -2053;
        current.lanes &= ~lanes;
      }
      function resetHooksOnUnwind(workInProgress2) {
        if (didScheduleRenderPhaseUpdate) {
          for (workInProgress2 = workInProgress2.memoizedState; null !== workInProgress2; ) {
            var queue = workInProgress2.queue;
            null !== queue && (queue.pending = null);
            workInProgress2 = workInProgress2.next;
          }
          didScheduleRenderPhaseUpdate = false;
        }
        renderLanes = 0;
        workInProgressHook = currentHook = currentlyRenderingFiber = null;
        didScheduleRenderPhaseUpdateDuringThisPass = false;
        thenableIndexCounter = localIdCounter = 0;
        thenableState = null;
      }
      function mountWorkInProgressHook() {
        var hook = {
          memoizedState: null,
          baseState: null,
          baseQueue: null,
          queue: null,
          next: null
        };
        null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
        return workInProgressHook;
      }
      function updateWorkInProgressHook() {
        if (null === currentHook) {
          var nextCurrentHook = currentlyRenderingFiber.alternate;
          nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
        } else nextCurrentHook = currentHook.next;
        var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
        if (null !== nextWorkInProgressHook)
          workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
        else {
          if (null === nextCurrentHook) {
            if (null === currentlyRenderingFiber.alternate)
              throw Error(formatProdErrorMessage(467));
            throw Error(formatProdErrorMessage(310));
          }
          currentHook = nextCurrentHook;
          nextCurrentHook = {
            memoizedState: currentHook.memoizedState,
            baseState: currentHook.baseState,
            baseQueue: currentHook.baseQueue,
            queue: currentHook.queue,
            next: null
          };
          null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
        }
        return workInProgressHook;
      }
      function createFunctionComponentUpdateQueue() {
        return { lastEffect: null, events: null, stores: null, memoCache: null };
      }
      function useThenable(thenable) {
        var index2 = thenableIndexCounter;
        thenableIndexCounter += 1;
        null === thenableState && (thenableState = []);
        thenable = trackUsedThenable(thenableState, thenable, index2);
        index2 = currentlyRenderingFiber;
        null === (null === workInProgressHook ? index2.memoizedState : workInProgressHook.next) && (index2 = index2.alternate, ReactSharedInternals.H = null === index2 || null === index2.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
        return thenable;
      }
      function use(usable) {
        if (null !== usable && "object" === typeof usable) {
          if ("function" === typeof usable.then) return useThenable(usable);
          if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
          if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
        }
        throw Error(formatProdErrorMessage(438, String(usable)));
      }
      function useMemoCache(size) {
        var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
        null !== updateQueue && (memoCache = updateQueue.memoCache);
        if (null == memoCache) {
          var current = currentlyRenderingFiber.alternate;
          null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
            data: current.data.map(function(array) {
              return array.slice();
            }),
            index: 0
          })));
        }
        null == memoCache && (memoCache = { data: [], index: 0 });
        null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
        updateQueue.memoCache = memoCache;
        updateQueue = memoCache.data[memoCache.index];
        if (void 0 === updateQueue)
          for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++)
            updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
        memoCache.index++;
        return updateQueue;
      }
      function basicStateReducer(state, action) {
        return "function" === typeof action ? action(state) : action;
      }
      function updateReducer(reducer) {
        var hook = updateWorkInProgressHook();
        return updateReducerImpl(hook, currentHook, reducer);
      }
      function updateReducerImpl(hook, current, reducer) {
        var queue = hook.queue;
        if (null === queue) throw Error(formatProdErrorMessage(311));
        queue.lastRenderedReducer = reducer;
        var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
        if (null !== pendingQueue) {
          if (null !== baseQueue) {
            var baseFirst = baseQueue.next;
            baseQueue.next = pendingQueue.next;
            pendingQueue.next = baseFirst;
          }
          current.baseQueue = baseQueue = pendingQueue;
          queue.pending = null;
        }
        pendingQueue = hook.baseState;
        if (null === baseQueue) hook.memoizedState = pendingQueue;
        else {
          current = baseQueue.next;
          var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = false;
          do {
            var updateLane = update.lane & -536870913;
            if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
              var revertLane = update.revertLane;
              if (0 === revertLane)
                null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: update.action,
                  hasEagerState: update.hasEagerState,
                  eagerState: update.eagerState,
                  next: null
                }), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = true);
              else if ((renderLanes & revertLane) === revertLane) {
                update = update.next;
                revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = true);
                continue;
              } else
                updateLane = {
                  lane: 0,
                  revertLane: update.revertLane,
                  gesture: null,
                  action: update.action,
                  hasEagerState: update.hasEagerState,
                  eagerState: update.eagerState,
                  next: null
                }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
              updateLane = update.action;
              shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
              pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
            } else
              revertLane = {
                lane: updateLane,
                revertLane: update.revertLane,
                gesture: update.gesture,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
            update = update.next;
          } while (null !== update && update !== current);
          null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
          if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = true, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer)))
            throw reducer;
          hook.memoizedState = pendingQueue;
          hook.baseState = baseFirst;
          hook.baseQueue = newBaseQueueLast;
          queue.lastRenderedState = pendingQueue;
        }
        null === baseQueue && (queue.lanes = 0);
        return [hook.memoizedState, queue.dispatch];
      }
      function rerenderReducer(reducer) {
        var hook = updateWorkInProgressHook(), queue = hook.queue;
        if (null === queue) throw Error(formatProdErrorMessage(311));
        queue.lastRenderedReducer = reducer;
        var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
        if (null !== lastRenderPhaseUpdate) {
          queue.pending = null;
          var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
          do
            newState = reducer(newState, update.action), update = update.next;
          while (update !== lastRenderPhaseUpdate);
          objectIs(newState, hook.memoizedState) || (didReceiveUpdate = true);
          hook.memoizedState = newState;
          null === hook.baseQueue && (hook.baseState = newState);
          queue.lastRenderedState = newState;
        }
        return [newState, dispatch];
      }
      function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
        var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
        if (isHydrating$jscomp$0) {
          if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
          getServerSnapshot = getServerSnapshot();
        } else getServerSnapshot = getSnapshot();
        var snapshotChanged = !objectIs(
          (currentHook || hook).memoizedState,
          getServerSnapshot
        );
        snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = true);
        hook = hook.queue;
        updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [
          subscribe
        ]);
        subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
        pushSimpleEffect(
          subscribe ? 9 : 8,
          { destroy: void 0 },
          updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot),
          null
        );
        if (subscribe) {
          fiber.flags |= 2048;
          if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
          isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
        }
        return getServerSnapshot;
      }
      function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
        fiber.flags |= 16384;
        fiber = { getSnapshot, value: renderedSnapshot };
        getSnapshot = currentlyRenderingFiber.updateQueue;
        null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
      }
      function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
        inst.value = nextSnapshot;
        inst.getSnapshot = getSnapshot;
        checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
      }
      function subscribeToStore(fiber, inst, subscribe) {
        return subscribe(function() {
          checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
        });
      }
      function checkIfSnapshotChanged(inst) {
        var latestGetSnapshot = inst.getSnapshot;
        inst = inst.value;
        try {
          var nextValue = latestGetSnapshot();
          return !objectIs(inst, nextValue);
        } catch (error) {
          return true;
        }
      }
      function forceStoreRerender(fiber) {
        var root2 = enqueueConcurrentRenderForLane(fiber, 2);
        null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2);
      }
      function mountStateImpl(initialState) {
        var hook = mountWorkInProgressHook();
        if ("function" === typeof initialState) {
          var initialStateInitializer = initialState;
          initialState = initialStateInitializer();
          if (shouldDoubleInvokeUserFnsInHooksDEV) {
            setIsStrictModeForDevtools(true);
            try {
              initialStateInitializer();
            } finally {
              setIsStrictModeForDevtools(false);
            }
          }
        }
        hook.memoizedState = hook.baseState = initialState;
        hook.queue = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: initialState
        };
        return hook;
      }
      function updateOptimisticImpl(hook, current, passthrough, reducer) {
        hook.baseState = passthrough;
        return updateReducerImpl(
          hook,
          currentHook,
          "function" === typeof reducer ? reducer : basicStateReducer
        );
      }
      function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
        if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
        fiber = actionQueue.action;
        if (null !== fiber) {
          var actionNode = {
            payload,
            action: fiber,
            next: null,
            isTransition: true,
            status: "pending",
            value: null,
            reason: null,
            listeners: [],
            then: function(listener) {
              actionNode.listeners.push(listener);
            }
          };
          null !== ReactSharedInternals.T ? setPendingState(true) : actionNode.isTransition = false;
          setState(actionNode);
          setPendingState = actionQueue.pending;
          null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
        }
      }
      function runActionStateAction(actionQueue, node) {
        var action = node.action, payload = node.payload, prevState = actionQueue.state;
        if (node.isTransition) {
          var prevTransition = ReactSharedInternals.T, currentTransition = {};
          currentTransition.types = null !== prevTransition ? prevTransition.types : null;
          ReactSharedInternals.T = currentTransition;
          try {
            var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
            null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
            handleActionReturnValue(actionQueue, node, returnValue);
          } catch (error) {
            onActionError(actionQueue, node, error);
          } finally {
            null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
          }
        } else
          try {
            prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
          } catch (error$70) {
            onActionError(actionQueue, node, error$70);
          }
      }
      function handleActionReturnValue(actionQueue, node, returnValue) {
        null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(
          function(nextState) {
            onActionSuccess(actionQueue, node, nextState);
          },
          function(error) {
            return onActionError(actionQueue, node, error);
          }
        ) : onActionSuccess(actionQueue, node, returnValue);
      }
      function onActionSuccess(actionQueue, actionNode, nextState) {
        actionNode.status = "fulfilled";
        actionNode.value = nextState;
        notifyActionListeners(actionNode);
        actionQueue.state = nextState;
        actionNode = actionQueue.pending;
        null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
      }
      function onActionError(actionQueue, actionNode, error) {
        var last = actionQueue.pending;
        actionQueue.pending = null;
        if (null !== last) {
          last = last.next;
          do
            actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
          while (actionNode !== last);
        }
        actionQueue.action = null;
      }
      function notifyActionListeners(actionNode) {
        actionNode = actionNode.listeners;
        for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
      }
      function actionStateReducer(oldState, newState) {
        return newState;
      }
      function mountActionState(action, initialStateProp) {
        if (isHydrating) {
          var ssrFormState = workInProgressRoot.formState;
          if (null !== ssrFormState) {
            a: {
              var JSCompiler_inline_result = currentlyRenderingFiber;
              if (isHydrating) {
                if (nextHydratableInstance) {
                  b: {
                    var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
                    for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType; ) {
                      if (!inRootOrSingleton) {
                        JSCompiler_inline_result$jscomp$0 = null;
                        break b;
                      }
                      JSCompiler_inline_result$jscomp$0 = getNextHydratable(
                        JSCompiler_inline_result$jscomp$0.nextSibling
                      );
                      if (null === JSCompiler_inline_result$jscomp$0) {
                        JSCompiler_inline_result$jscomp$0 = null;
                        break b;
                      }
                    }
                    inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
                    JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
                  }
                  if (JSCompiler_inline_result$jscomp$0) {
                    nextHydratableInstance = getNextHydratable(
                      JSCompiler_inline_result$jscomp$0.nextSibling
                    );
                    JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
                    break a;
                  }
                }
                throwOnHydrationMismatch(JSCompiler_inline_result);
              }
              JSCompiler_inline_result = false;
            }
            JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
          }
        }
        ssrFormState = mountWorkInProgressHook();
        ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
        JSCompiler_inline_result = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: actionStateReducer,
          lastRenderedState: initialStateProp
        };
        ssrFormState.queue = JSCompiler_inline_result;
        ssrFormState = dispatchSetState.bind(
          null,
          currentlyRenderingFiber,
          JSCompiler_inline_result
        );
        JSCompiler_inline_result.dispatch = ssrFormState;
        JSCompiler_inline_result = mountStateImpl(false);
        inRootOrSingleton = dispatchOptimisticSetState.bind(
          null,
          currentlyRenderingFiber,
          false,
          JSCompiler_inline_result.queue
        );
        JSCompiler_inline_result = mountWorkInProgressHook();
        JSCompiler_inline_result$jscomp$0 = {
          state: initialStateProp,
          dispatch: null,
          action,
          pending: null
        };
        JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
        ssrFormState = dispatchActionState.bind(
          null,
          currentlyRenderingFiber,
          JSCompiler_inline_result$jscomp$0,
          inRootOrSingleton,
          ssrFormState
        );
        JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
        JSCompiler_inline_result.memoizedState = action;
        return [initialStateProp, ssrFormState, false];
      }
      function updateActionState(action) {
        var stateHook = updateWorkInProgressHook();
        return updateActionStateImpl(stateHook, currentHook, action);
      }
      function updateActionStateImpl(stateHook, currentStateHook, action) {
        currentStateHook = updateReducerImpl(
          stateHook,
          currentStateHook,
          actionStateReducer
        )[0];
        stateHook = updateReducer(basicStateReducer)[0];
        if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then)
          try {
            var state = useThenable(currentStateHook);
          } catch (x) {
            if (x === SuspenseException) throw SuspenseActionException;
            throw x;
          }
        else state = currentStateHook;
        currentStateHook = updateWorkInProgressHook();
        var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
        action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(
          9,
          { destroy: void 0 },
          actionStateActionEffect.bind(null, actionQueue, action),
          null
        ));
        return [state, dispatch, stateHook];
      }
      function actionStateActionEffect(actionQueue, action) {
        actionQueue.action = action;
      }
      function rerenderActionState(action) {
        var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
        if (null !== currentStateHook)
          return updateActionStateImpl(stateHook, currentStateHook, action);
        updateWorkInProgressHook();
        stateHook = stateHook.memoizedState;
        currentStateHook = updateWorkInProgressHook();
        var dispatch = currentStateHook.queue.dispatch;
        currentStateHook.memoizedState = action;
        return [stateHook, dispatch, false];
      }
      function pushSimpleEffect(tag, inst, create, deps) {
        tag = { tag, create, deps, inst, next: null };
        inst = currentlyRenderingFiber.updateQueue;
        null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
        create = inst.lastEffect;
        null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
        return tag;
      }
      function updateRef() {
        return updateWorkInProgressHook().memoizedState;
      }
      function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
        var hook = mountWorkInProgressHook();
        currentlyRenderingFiber.flags |= fiberFlags;
        hook.memoizedState = pushSimpleEffect(
          1 | hookFlags,
          { destroy: void 0 },
          create,
          void 0 === deps ? null : deps
        );
      }
      function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
        var hook = updateWorkInProgressHook();
        deps = void 0 === deps ? null : deps;
        var inst = hook.memoizedState.inst;
        null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(
          1 | hookFlags,
          inst,
          create,
          deps
        ));
      }
      function mountEffect(create, deps) {
        mountEffectImpl(8390656, 8, create, deps);
      }
      function updateEffect(create, deps) {
        updateEffectImpl(2048, 8, create, deps);
      }
      function useEffectEventImpl(payload) {
        currentlyRenderingFiber.flags |= 4;
        var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
        if (null === componentUpdateQueue)
          componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
        else {
          var events = componentUpdateQueue.events;
          null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
        }
      }
      function updateEvent(callback) {
        var ref = updateWorkInProgressHook().memoizedState;
        useEffectEventImpl({ ref, nextImpl: callback });
        return function() {
          if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
          return ref.impl.apply(void 0, arguments);
        };
      }
      function updateInsertionEffect(create, deps) {
        return updateEffectImpl(4, 2, create, deps);
      }
      function updateLayoutEffect(create, deps) {
        return updateEffectImpl(4, 4, create, deps);
      }
      function imperativeHandleEffect(create, ref) {
        if ("function" === typeof ref) {
          create = create();
          var refCleanup = ref(create);
          return function() {
            "function" === typeof refCleanup ? refCleanup() : ref(null);
          };
        }
        if (null !== ref && void 0 !== ref)
          return create = create(), ref.current = create, function() {
            ref.current = null;
          };
      }
      function updateImperativeHandle(ref, create, deps) {
        deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
        updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
      }
      function mountDebugValue() {
      }
      function updateCallback(callback, deps) {
        var hook = updateWorkInProgressHook();
        deps = void 0 === deps ? null : deps;
        var prevState = hook.memoizedState;
        if (null !== deps && areHookInputsEqual(deps, prevState[1]))
          return prevState[0];
        hook.memoizedState = [callback, deps];
        return callback;
      }
      function updateMemo(nextCreate, deps) {
        var hook = updateWorkInProgressHook();
        deps = void 0 === deps ? null : deps;
        var prevState = hook.memoizedState;
        if (null !== deps && areHookInputsEqual(deps, prevState[1]))
          return prevState[0];
        prevState = nextCreate();
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(true);
          try {
            nextCreate();
          } finally {
            setIsStrictModeForDevtools(false);
          }
        }
        hook.memoizedState = [prevState, deps];
        return prevState;
      }
      function mountDeferredValueImpl(hook, value, initialValue) {
        if (void 0 === initialValue || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
          return hook.memoizedState = value;
        hook.memoizedState = initialValue;
        hook = requestDeferredLane();
        currentlyRenderingFiber.lanes |= hook;
        workInProgressRootSkippedLanes |= hook;
        return initialValue;
      }
      function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
        if (objectIs(value, prevValue)) return value;
        if (null !== currentTreeHiddenStackCursor.current)
          return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = true), hook;
        if (0 === (renderLanes & 106) || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
          return didReceiveUpdate = true, hook.memoizedState = value;
        hook = requestDeferredLane();
        currentlyRenderingFiber.lanes |= hook;
        workInProgressRootSkippedLanes |= hook;
        return prevValue;
      }
      function startTransition(fiber, queue, pendingState, finishedState, callback) {
        var previousPriority = ReactDOMSharedInternals.p;
        ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = null !== prevTransition ? prevTransition.types : null;
        ReactSharedInternals.T = currentTransition;
        dispatchOptimisticSetState(fiber, false, queue, pendingState);
        try {
          var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) {
            var thenableForFinishedState = chainThenableValue(
              returnValue,
              finishedState
            );
            dispatchSetStateInternal(
              fiber,
              queue,
              thenableForFinishedState,
              requestUpdateLane(fiber)
            );
          } else
            dispatchSetStateInternal(
              fiber,
              queue,
              finishedState,
              requestUpdateLane(fiber)
            );
        } catch (error) {
          dispatchSetStateInternal(
            fiber,
            queue,
            { then: function() {
            }, status: "rejected", reason: error },
            requestUpdateLane()
          );
        } finally {
          ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      }
      function noop() {
      }
      function startHostTransition(formFiber, pendingState, action, formData) {
        if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
        var queue = ensureFormComponentIsStateful(formFiber).queue;
        startTransition(
          formFiber,
          queue,
          pendingState,
          sharedNotPendingObject,
          null === action ? noop : function() {
            requestFormReset$1(formFiber);
            return action(formData);
          }
        );
      }
      function ensureFormComponentIsStateful(formFiber) {
        var existingStateHook = formFiber.memoizedState;
        if (null !== existingStateHook) return existingStateHook;
        existingStateHook = {
          memoizedState: sharedNotPendingObject,
          baseState: sharedNotPendingObject,
          baseQueue: null,
          queue: {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: basicStateReducer,
            lastRenderedState: sharedNotPendingObject
          },
          next: null
        };
        var initialResetState = {};
        existingStateHook.next = {
          memoizedState: initialResetState,
          baseState: initialResetState,
          baseQueue: null,
          queue: {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: basicStateReducer,
            lastRenderedState: initialResetState
          },
          next: null
        };
        formFiber.memoizedState = existingStateHook;
        formFiber = formFiber.alternate;
        null !== formFiber && (formFiber.memoizedState = existingStateHook);
        return existingStateHook;
      }
      function requestFormReset$1(formFiber) {
        var stateHook = ensureFormComponentIsStateful(formFiber);
        null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
        dispatchSetStateInternal(
          formFiber,
          stateHook.next.queue,
          {},
          requestUpdateLane()
        );
      }
      function useHostTransitionStatus() {
        return readContext(HostTransitionContext);
      }
      function updateId() {
        return updateWorkInProgressHook().memoizedState;
      }
      function updateRefresh() {
        return updateWorkInProgressHook().memoizedState;
      }
      function refreshCache(fiber) {
        for (var provider = fiber.return; null !== provider; ) {
          switch (provider.tag) {
            case 24:
            case 3:
              var lane = requestUpdateLane();
              fiber = createUpdate(lane);
              var root$73 = enqueueUpdate(provider, fiber, lane);
              null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
              provider = { cache: createCache() };
              fiber.payload = provider;
              return;
          }
          provider = provider.return;
        }
      }
      function dispatchReducerAction(fiber, queue, action) {
        var lane = requestUpdateLane();
        action = {
          lane,
          revertLane: 0,
          gesture: null,
          action,
          hasEagerState: false,
          eagerState: null,
          next: null
        };
        isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
      }
      function dispatchSetState(fiber, queue, action) {
        var lane = requestUpdateLane();
        dispatchSetStateInternal(fiber, queue, action, lane);
      }
      function dispatchSetStateInternal(fiber, queue, action, lane) {
        var update = {
          lane,
          revertLane: 0,
          gesture: null,
          action,
          hasEagerState: false,
          eagerState: null,
          next: null
        };
        if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
        else {
          var alternate = fiber.alternate;
          if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate))
            try {
              var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
              update.hasEagerState = true;
              update.eagerState = eagerState;
              if (objectIs(eagerState, currentState))
                return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), false;
            } catch (error) {
            } finally {
            }
          action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
          if (null !== action)
            return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), true;
        }
        return false;
      }
      function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
        action = {
          lane: 2,
          revertLane: requestTransitionLane(),
          gesture: null,
          action,
          hasEagerState: false,
          eagerState: null,
          next: null
        };
        if (isRenderPhaseUpdate(fiber)) {
          if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
        } else
          throwIfDuringRender = enqueueConcurrentHookUpdate(
            fiber,
            queue,
            action,
            2
          ), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
      }
      function isRenderPhaseUpdate(fiber) {
        var alternate = fiber.alternate;
        return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
      }
      function enqueueRenderPhaseUpdate(queue, update) {
        didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = true;
        var pending = queue.pending;
        null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
        queue.pending = update;
      }
      function entangleTransitionUpdate(root2, queue, lane) {
        if (0 !== (lane & 4194048)) {
          var queueLanes = queue.lanes;
          queueLanes &= root2.pendingLanes;
          lane |= queueLanes;
          queue.lanes = lane;
          markRootEntangled(root2, lane);
        }
      }
      var ContextOnlyDispatcher = {
        readContext,
        use,
        useCallback: throwInvalidHookError,
        useContext: throwInvalidHookError,
        useEffect: throwInvalidHookError,
        useImperativeHandle: throwInvalidHookError,
        useLayoutEffect: throwInvalidHookError,
        useInsertionEffect: throwInvalidHookError,
        useMemo: throwInvalidHookError,
        useReducer: throwInvalidHookError,
        useRef: throwInvalidHookError,
        useState: throwInvalidHookError,
        useDebugValue: throwInvalidHookError,
        useDeferredValue: throwInvalidHookError,
        useTransition: throwInvalidHookError,
        useSyncExternalStore: throwInvalidHookError,
        useId: throwInvalidHookError,
        useHostTransitionStatus: throwInvalidHookError,
        useFormState: throwInvalidHookError,
        useActionState: throwInvalidHookError,
        useOptimistic: throwInvalidHookError,
        useMemoCache: throwInvalidHookError,
        useCacheRefresh: throwInvalidHookError,
        useEffectEvent: throwInvalidHookError
      };
      var HooksDispatcherOnMount = {
        readContext,
        use,
        useCallback: function(callback, deps) {
          mountWorkInProgressHook().memoizedState = [
            callback,
            void 0 === deps ? null : deps
          ];
          return callback;
        },
        useContext: readContext,
        useEffect: mountEffect,
        useImperativeHandle: function(ref, create, deps) {
          deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
          mountEffectImpl(
            4194308,
            4,
            imperativeHandleEffect.bind(null, create, ref),
            deps
          );
        },
        useLayoutEffect: function(create, deps) {
          return mountEffectImpl(4194308, 4, create, deps);
        },
        useInsertionEffect: function(create, deps) {
          mountEffectImpl(4, 2, create, deps);
        },
        useMemo: function(nextCreate, deps) {
          var hook = mountWorkInProgressHook();
          deps = void 0 === deps ? null : deps;
          var nextValue = nextCreate();
          if (shouldDoubleInvokeUserFnsInHooksDEV) {
            setIsStrictModeForDevtools(true);
            try {
              nextCreate();
            } finally {
              setIsStrictModeForDevtools(false);
            }
          }
          hook.memoizedState = [nextValue, deps];
          return nextValue;
        },
        useReducer: function(reducer, initialArg, init) {
          var hook = mountWorkInProgressHook();
          if (void 0 !== init) {
            var initialState = init(initialArg);
            if (shouldDoubleInvokeUserFnsInHooksDEV) {
              setIsStrictModeForDevtools(true);
              try {
                init(initialArg);
              } finally {
                setIsStrictModeForDevtools(false);
              }
            }
          } else initialState = initialArg;
          hook.memoizedState = hook.baseState = initialState;
          reducer = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: reducer,
            lastRenderedState: initialState
          };
          hook.queue = reducer;
          reducer = reducer.dispatch = dispatchReducerAction.bind(
            null,
            currentlyRenderingFiber,
            reducer
          );
          return [hook.memoizedState, reducer];
        },
        useRef: function(initialValue) {
          var hook = mountWorkInProgressHook();
          initialValue = { current: initialValue };
          return hook.memoizedState = initialValue;
        },
        useState: function(initialState) {
          initialState = mountStateImpl(initialState);
          var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
          queue.dispatch = dispatch;
          return [initialState.memoizedState, dispatch];
        },
        useDebugValue: mountDebugValue,
        useDeferredValue: function(value, initialValue) {
          var hook = mountWorkInProgressHook();
          return mountDeferredValueImpl(hook, value, initialValue);
        },
        useTransition: function() {
          var stateHook = mountStateImpl(false);
          stateHook = startTransition.bind(
            null,
            currentlyRenderingFiber,
            stateHook.queue,
            true,
            false
          );
          mountWorkInProgressHook().memoizedState = stateHook;
          return [false, stateHook];
        },
        useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
          var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
          if (isHydrating) {
            if (void 0 === getServerSnapshot)
              throw Error(formatProdErrorMessage(407));
            getServerSnapshot = getServerSnapshot();
          } else {
            getServerSnapshot = getSnapshot();
            if (null === workInProgressRoot)
              throw Error(formatProdErrorMessage(349));
            0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
          }
          hook.memoizedState = getServerSnapshot;
          var inst = { value: getServerSnapshot, getSnapshot };
          hook.queue = inst;
          mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [
            subscribe
          ]);
          fiber.flags |= 2048;
          pushSimpleEffect(
            9,
            { destroy: void 0 },
            updateStoreInstance.bind(
              null,
              fiber,
              inst,
              getServerSnapshot,
              getSnapshot
            ),
            null
          );
          return getServerSnapshot;
        },
        useId: function() {
          var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
          if (isHydrating) {
            var JSCompiler_inline_result = treeContextOverflow;
            var idWithLeadingBit = treeContextId;
            JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
            identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
            JSCompiler_inline_result = localIdCounter++;
            0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
            identifierPrefix += "_";
          } else
            JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
          return hook.memoizedState = identifierPrefix;
        },
        useHostTransitionStatus,
        useFormState: mountActionState,
        useActionState: mountActionState,
        useOptimistic: function(passthrough) {
          var hook = mountWorkInProgressHook();
          hook.memoizedState = hook.baseState = passthrough;
          var queue = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: null,
            lastRenderedState: null
          };
          hook.queue = queue;
          hook = dispatchOptimisticSetState.bind(
            null,
            currentlyRenderingFiber,
            true,
            queue
          );
          queue.dispatch = hook;
          return [passthrough, hook];
        },
        useMemoCache,
        useCacheRefresh: function() {
          return mountWorkInProgressHook().memoizedState = refreshCache.bind(
            null,
            currentlyRenderingFiber
          );
        },
        useEffectEvent: function(callback) {
          var hook = mountWorkInProgressHook(), ref = { impl: callback };
          hook.memoizedState = ref;
          return function() {
            if (0 !== (executionContext & 2))
              throw Error(formatProdErrorMessage(440));
            return ref.impl.apply(void 0, arguments);
          };
        }
      };
      var HooksDispatcherOnUpdate = {
        readContext,
        use,
        useCallback: updateCallback,
        useContext: readContext,
        useEffect: updateEffect,
        useImperativeHandle: updateImperativeHandle,
        useInsertionEffect: updateInsertionEffect,
        useLayoutEffect: updateLayoutEffect,
        useMemo: updateMemo,
        useReducer: updateReducer,
        useRef: updateRef,
        useState: function() {
          return updateReducer(basicStateReducer);
        },
        useDebugValue: mountDebugValue,
        useDeferredValue: function(value, initialValue) {
          var hook = updateWorkInProgressHook();
          return updateDeferredValueImpl(
            hook,
            currentHook.memoizedState,
            value,
            initialValue
          );
        },
        useTransition: function() {
          var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
          return [
            "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
            start
          ];
        },
        useSyncExternalStore: updateSyncExternalStore,
        useId: updateId,
        useHostTransitionStatus,
        useFormState: updateActionState,
        useActionState: updateActionState,
        useOptimistic: function(passthrough, reducer) {
          var hook = updateWorkInProgressHook();
          return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
        },
        useMemoCache,
        useCacheRefresh: updateRefresh,
        useEffectEvent: updateEvent
      };
      var HooksDispatcherOnRerender = {
        readContext,
        use,
        useCallback: updateCallback,
        useContext: readContext,
        useEffect: updateEffect,
        useImperativeHandle: updateImperativeHandle,
        useInsertionEffect: updateInsertionEffect,
        useLayoutEffect: updateLayoutEffect,
        useMemo: updateMemo,
        useReducer: rerenderReducer,
        useRef: updateRef,
        useState: function() {
          return rerenderReducer(basicStateReducer);
        },
        useDebugValue: mountDebugValue,
        useDeferredValue: function(value, initialValue) {
          var hook = updateWorkInProgressHook();
          return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(
            hook,
            currentHook.memoizedState,
            value,
            initialValue
          );
        },
        useTransition: function() {
          var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
          return [
            "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
            start
          ];
        },
        useSyncExternalStore: updateSyncExternalStore,
        useId: updateId,
        useHostTransitionStatus,
        useFormState: rerenderActionState,
        useActionState: rerenderActionState,
        useOptimistic: function(passthrough, reducer) {
          var hook = updateWorkInProgressHook();
          if (null !== currentHook)
            return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
          hook.baseState = passthrough;
          return [passthrough, hook.queue.dispatch];
        },
        useMemoCache,
        useCacheRefresh: updateRefresh,
        useEffectEvent: updateEvent
      };
      function applyDerivedStateFromProps(workInProgress2, ctor, getDerivedStateFromProps, nextProps) {
        ctor = workInProgress2.memoizedState;
        getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
        getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
        workInProgress2.memoizedState = getDerivedStateFromProps;
        0 === workInProgress2.lanes && (workInProgress2.updateQueue.baseState = getDerivedStateFromProps);
      }
      var classComponentUpdater = {
        enqueueSetState: function(inst, payload, callback) {
          inst = inst._reactInternals;
          var lane = requestUpdateLane(), update = createUpdate(lane);
          update.payload = payload;
          void 0 !== callback && null !== callback && (update.callback = callback);
          payload = enqueueUpdate(inst, update, lane);
          null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
        },
        enqueueReplaceState: function(inst, payload, callback) {
          inst = inst._reactInternals;
          var lane = requestUpdateLane(), update = createUpdate(lane);
          update.tag = 1;
          update.payload = payload;
          void 0 !== callback && null !== callback && (update.callback = callback);
          payload = enqueueUpdate(inst, update, lane);
          null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
        },
        enqueueForceUpdate: function(inst, callback) {
          inst = inst._reactInternals;
          var lane = requestUpdateLane(), update = createUpdate(lane);
          update.tag = 2;
          void 0 !== callback && null !== callback && (update.callback = callback);
          callback = enqueueUpdate(inst, update, lane);
          null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
        }
      };
      function checkShouldComponentUpdate(workInProgress2, ctor, oldProps, newProps, oldState, newState, nextContext) {
        workInProgress2 = workInProgress2.stateNode;
        return "function" === typeof workInProgress2.shouldComponentUpdate ? workInProgress2.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : true;
      }
      function callComponentWillReceiveProps(workInProgress2, instance, newProps, nextContext) {
        workInProgress2 = instance.state;
        "function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
        "function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
        instance.state !== workInProgress2 && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
      }
      function resolveClassComponentProps(Component, baseProps) {
        var newProps = baseProps;
        if ("ref" in baseProps) {
          newProps = {};
          for (var propName in baseProps)
            "ref" !== propName && (newProps[propName] = baseProps[propName]);
        }
        if (Component = Component.defaultProps) {
          newProps === baseProps && (newProps = assign({}, newProps));
          for (var propName$77 in Component)
            void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
        }
        return newProps;
      }
      function defaultOnUncaughtError(error) {
        reportGlobalError(error);
      }
      function defaultOnCaughtError(error) {
        console.error(error);
      }
      function defaultOnRecoverableError(error) {
        reportGlobalError(error);
      }
      function logUncaughtError(root2, errorInfo) {
        try {
          var onUncaughtError = root2.onUncaughtError;
          onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
        } catch (e$78) {
          setTimeout(function() {
            throw e$78;
          });
        }
      }
      function logCaughtError(root2, boundary, errorInfo) {
        try {
          var onCaughtError = root2.onCaughtError;
          onCaughtError(errorInfo.value, {
            componentStack: errorInfo.stack,
            errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
          });
        } catch (e$79) {
          setTimeout(function() {
            throw e$79;
          });
        }
      }
      function createRootErrorUpdate(root2, errorInfo, lane) {
        lane = createUpdate(lane);
        lane.tag = 3;
        lane.payload = { element: null };
        lane.callback = function() {
          logUncaughtError(root2, errorInfo);
        };
        return lane;
      }
      function createClassErrorUpdate(lane) {
        lane = createUpdate(lane);
        lane.tag = 3;
        return lane;
      }
      function initializeClassErrorUpdate(update, root2, fiber, errorInfo) {
        var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
        if ("function" === typeof getDerivedStateFromError) {
          var error = errorInfo.value;
          update.payload = function() {
            return getDerivedStateFromError(error);
          };
          update.callback = function() {
            logCaughtError(root2, fiber, errorInfo);
          };
        }
        var inst = fiber.stateNode;
        null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
          logCaughtError(root2, fiber, errorInfo);
          "function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
          var stack = errorInfo.stack;
          this.componentDidCatch(errorInfo.value, {
            componentStack: null !== stack ? stack : ""
          });
        });
      }
      function throwException(root2, returnFiber, sourceFiber, value, rootRenderLanes) {
        sourceFiber.flags |= 32768;
        if (null !== value && "object" === typeof value && "function" === typeof value.then) {
          returnFiber = sourceFiber.alternate;
          null !== returnFiber && propagateParentContextChanges(
            returnFiber,
            sourceFiber,
            rootRenderLanes,
            true
          );
          sourceFiber = suspenseHandlerStackCursor.current;
          if (null !== sourceFiber) {
            switch (sourceFiber.tag) {
              case 31:
              case 13:
              case 19:
                return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root2, value, rootRenderLanes)), false;
              case 22:
                return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
                  transitions: null,
                  markerInstances: null,
                  retryQueue: /* @__PURE__ */ new Set([value])
                }, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root2, value, rootRenderLanes)), false;
            }
            throw Error(formatProdErrorMessage(435, sourceFiber.tag));
          }
          attachPingListener(root2, value, rootRenderLanes);
          renderDidSuspendDelayIfPossible();
          return false;
        }
        if (isHydrating)
          return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root2 = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root2, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), {
            cause: value
          }), queueHydrationError(
            createCapturedValueAtFiber(returnFiber, sourceFiber)
          )), root2 = root2.current.alternate, root2.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root2.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(
            root2.stateNode,
            value,
            rootRenderLanes
          ), enqueueCapturedUpdate(root2, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), false;
        var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
        wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
        null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
        4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
        if (null === returnFiber) return true;
        value = createCapturedValueAtFiber(value, sourceFiber);
        sourceFiber = returnFiber;
        do {
          switch (sourceFiber.tag) {
            case 3:
              return sourceFiber.flags |= 65536, root2 = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root2, root2 = createRootErrorUpdate(sourceFiber.stateNode, value, root2), enqueueCapturedUpdate(sourceFiber, root2), false;
            case 1:
              returnFiber = sourceFiber.type;
              wrapperError = sourceFiber.stateNode;
              if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError))))
                return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(
                  rootRenderLanes,
                  root2,
                  sourceFiber,
                  value
                ), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), false;
              break;
            case 22:
              if (null !== sourceFiber.memoizedState)
                return sourceFiber.flags |= 65536, false;
          }
          sourceFiber = sourceFiber.return;
        } while (null !== sourceFiber);
        return false;
      }
      var SelectiveHydrationException = Error(formatProdErrorMessage(461));
      var didReceiveUpdate = false;
      function reconcileChildren(current, workInProgress2, nextChildren, renderLanes2) {
        workInProgress2.child = null === current ? mountChildFibers(workInProgress2, null, nextChildren, renderLanes2) : reconcileChildFibers(
          workInProgress2,
          current.child,
          nextChildren,
          renderLanes2
        );
      }
      function updateForwardRef(current, workInProgress2, Component, nextProps, renderLanes2) {
        Component = Component.render;
        var ref = workInProgress2.ref;
        if ("ref" in nextProps) {
          var propsWithoutRef = {};
          for (var key in nextProps)
            "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
        } else propsWithoutRef = nextProps;
        prepareToReadContext(workInProgress2);
        nextProps = renderWithHooks(
          current,
          workInProgress2,
          Component,
          propsWithoutRef,
          ref,
          renderLanes2
        );
        key = checkDidRenderIdHook();
        if (null !== current && !didReceiveUpdate)
          return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        isHydrating && key && pushMaterializedTreeId(workInProgress2);
        workInProgress2.flags |= 1;
        reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
        return workInProgress2.child;
      }
      function updateMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        if (null === current) {
          var type = Component.type;
          if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare)
            return workInProgress2.tag = 15, workInProgress2.type = type, updateSimpleMemoComponent(
              current,
              workInProgress2,
              type,
              nextProps,
              renderLanes2
            );
          current = createFiberFromTypeAndProps(
            Component.type,
            null,
            nextProps,
            workInProgress2,
            workInProgress2.mode,
            renderLanes2
          );
          current.ref = workInProgress2.ref;
          current.return = workInProgress2;
          return workInProgress2.child = current;
        }
        type = current.child;
        if (!checkScheduledUpdateOrContext(current, renderLanes2)) {
          var prevProps = type.memoizedProps;
          Component = Component.compare;
          Component = null !== Component ? Component : shallowEqual;
          if (Component(prevProps, nextProps) && current.ref === workInProgress2.ref)
            return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        }
        workInProgress2.flags |= 1;
        current = createWorkInProgress(type, nextProps);
        current.ref = workInProgress2.ref;
        current.return = workInProgress2;
        return workInProgress2.child = current;
      }
      function updateSimpleMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        if (null !== current) {
          var prevProps = current.memoizedProps;
          if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress2.ref)
            if (didReceiveUpdate = false, workInProgress2.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes2))
              0 !== (current.flags & 131072) && (didReceiveUpdate = true);
            else
              return workInProgress2.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        }
        return updateFunctionComponent(
          current,
          workInProgress2,
          Component,
          nextProps,
          renderLanes2
        );
      }
      function updateOffscreenComponent(current, workInProgress2, renderLanes2, nextProps) {
        var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
        null === current && null === workInProgress2.stateNode && (workInProgress2.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null
        });
        if ("hidden" === nextProps.mode) {
          if (0 !== (workInProgress2.flags & 128)) {
            prevState = null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2;
            if (null !== current) {
              nextProps = workInProgress2.child = current.child;
              for (nextChildren = 0; null !== nextProps; )
                nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
              nextProps = nextChildren & ~prevState;
            } else nextProps = 0, workInProgress2.child = null;
            return deferHiddenOffscreenComponent(
              current,
              workInProgress2,
              prevState,
              renderLanes2,
              nextProps
            );
          }
          if (0 !== (renderLanes2 & 536870912))
            workInProgress2.memoizedState = { baseLanes: 0, cachePool: null }, null !== current && pushTransition(
              workInProgress2,
              null !== prevState ? prevState.cachePool : null
            ), null !== prevState ? pushHiddenContext(workInProgress2, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress2);
          else
            return nextProps = workInProgress2.lanes = 536870912, deferHiddenOffscreenComponent(
              current,
              workInProgress2,
              null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2,
              renderLanes2,
              nextProps
            );
        } else
          null !== prevState ? (pushTransition(workInProgress2, prevState.cachePool), pushHiddenContext(workInProgress2, prevState), reuseSuspenseHandlerOnStack(), workInProgress2.memoizedState = null) : (null !== current && pushTransition(workInProgress2, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
        reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
        return workInProgress2.child;
      }
      function bailoutOffscreenComponent(current, workInProgress2) {
        null !== current && 22 === current.tag || null !== workInProgress2.stateNode || (workInProgress2.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null
        });
        return workInProgress2.sibling;
      }
      function deferHiddenOffscreenComponent(current, workInProgress2, nextBaseLanes, renderLanes2, remainingChildLanes) {
        var JSCompiler_inline_result = peekCacheFromPool();
        JSCompiler_inline_result = null === JSCompiler_inline_result ? null : { parent: CacheContext._currentValue, pool: JSCompiler_inline_result };
        workInProgress2.memoizedState = {
          baseLanes: nextBaseLanes,
          cachePool: JSCompiler_inline_result
        };
        null !== current && pushTransition(workInProgress2, null);
        reuseHiddenContextOnStack();
        pushOffscreenSuspenseHandler(workInProgress2);
        null !== current && propagateParentContextChanges(current, workInProgress2, renderLanes2, true);
        workInProgress2.childLanes = remainingChildLanes;
        return null;
      }
      function mountActivityChildren(workInProgress2, nextProps) {
        nextProps = mountWorkInProgressOffscreenFiber(
          { mode: nextProps.mode, children: nextProps.children },
          workInProgress2.mode
        );
        nextProps.ref = workInProgress2.ref;
        workInProgress2.child = nextProps;
        nextProps.return = workInProgress2;
        return nextProps;
      }
      function retryActivityComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
        reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
        current = mountActivityChildren(workInProgress2, workInProgress2.pendingProps);
        current.flags |= 2;
        popSuspenseHandler(workInProgress2);
        workInProgress2.memoizedState = null;
        return current;
      }
      function updateActivityComponent(current, workInProgress2, renderLanes2) {
        var nextProps = workInProgress2.pendingProps, didSuspend = 0 !== (workInProgress2.flags & 128);
        workInProgress2.flags &= -129;
        if (null === current) {
          if (isHydrating) {
            if ("hidden" === nextProps.mode)
              return current = mountActivityChildren(workInProgress2, nextProps), workInProgress2.lanes = 536870912, current.memoizedState = { baseLanes: 0, cachePool: null }, bailoutOffscreenComponent(null, current);
            pushDehydratedActivitySuspenseHandler(workInProgress2);
            (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
              current,
              rootOrSingletonContext
            ), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
              dehydrated: current,
              treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
              retryLane: 536870912,
              hydrationErrors: null
            }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
            if (null === current) throw throwOnHydrationMismatch(workInProgress2);
            workInProgress2.lanes = 536870912;
            return null;
          }
          return mountActivityChildren(workInProgress2, nextProps);
        }
        var prevState = current.memoizedState;
        if (null !== prevState) {
          var dehydrated = prevState.dehydrated;
          pushDehydratedActivitySuspenseHandler(workInProgress2);
          if (didSuspend)
            if (workInProgress2.flags & 256)
              workInProgress2.flags &= -257, workInProgress2 = retryActivityComponentWithoutHydrating(
                current,
                workInProgress2,
                renderLanes2
              );
            else if (null !== workInProgress2.memoizedState)
              workInProgress2.child = current.child, workInProgress2.flags |= 128, workInProgress2 = null;
            else throw Error(formatProdErrorMessage(558));
          else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false), didSuspend = 0 !== (renderLanes2 & current.childLanes), didReceiveUpdate || didSuspend) {
            if (null === currentTreeHiddenStackCursor.current) {
              nextProps = workInProgressRoot;
              if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes2), 0 !== dehydrated && dehydrated !== prevState.retryLane))
                throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
              renderDidSuspendDelayIfPossible();
            }
            workInProgress2 = retryActivityComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          } else
            current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress2, isHydrating = true, hydrationErrors = null, rootOrSingletonContext = false, null !== current && restoreSuspendedTreeContext(workInProgress2, current), workInProgress2 = mountActivityChildren(workInProgress2, nextProps), workInProgress2.flags |= 134221824;
          return workInProgress2;
        }
        current = createWorkInProgress(current.child, {
          mode: nextProps.mode,
          children: nextProps.children
        });
        current.ref = workInProgress2.ref;
        workInProgress2.child = current;
        current.return = workInProgress2;
        return current;
      }
      function markRef(current, workInProgress2) {
        var ref = workInProgress2.ref;
        if (null === ref)
          null !== current && null !== current.ref && (workInProgress2.flags |= 4194816);
        else {
          if ("function" !== typeof ref && "object" !== typeof ref)
            throw Error(formatProdErrorMessage(284));
          if (null === current || current.ref !== ref)
            workInProgress2.flags |= 4194816;
        }
      }
      function updateFunctionComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        prepareToReadContext(workInProgress2);
        Component = renderWithHooks(
          current,
          workInProgress2,
          Component,
          nextProps,
          void 0,
          renderLanes2
        );
        nextProps = checkDidRenderIdHook();
        if (null !== current && !didReceiveUpdate)
          return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        isHydrating && nextProps && pushMaterializedTreeId(workInProgress2);
        workInProgress2.flags |= 1;
        reconcileChildren(current, workInProgress2, Component, renderLanes2);
        return workInProgress2.child;
      }
      function replayFunctionComponent(current, workInProgress2, nextProps, Component, secondArg, renderLanes2) {
        prepareToReadContext(workInProgress2);
        workInProgress2.updateQueue = null;
        nextProps = renderWithHooksAgain(
          workInProgress2,
          Component,
          nextProps,
          secondArg
        );
        finishRenderingHooks(current);
        Component = checkDidRenderIdHook();
        if (null !== current && !didReceiveUpdate)
          return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        isHydrating && Component && pushMaterializedTreeId(workInProgress2);
        workInProgress2.flags |= 1;
        reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
        return workInProgress2.child;
      }
      function updateClassComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        prepareToReadContext(workInProgress2);
        if (null === workInProgress2.stateNode) {
          var context = emptyContextObject, contextType = Component.contextType;
          "object" === typeof contextType && null !== contextType && (context = readContext(contextType));
          context = new Component(nextProps, context);
          workInProgress2.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
          context.updater = classComponentUpdater;
          workInProgress2.stateNode = context;
          context._reactInternals = workInProgress2;
          context = workInProgress2.stateNode;
          context.props = nextProps;
          context.state = workInProgress2.memoizedState;
          context.refs = {};
          initializeUpdateQueue(workInProgress2);
          contextType = Component.contextType;
          context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
          context.state = workInProgress2.memoizedState;
          contextType = Component.getDerivedStateFromProps;
          "function" === typeof contextType && (applyDerivedStateFromProps(
            workInProgress2,
            Component,
            contextType,
            nextProps
          ), context.state = workInProgress2.memoizedState);
          "function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress2, nextProps, context, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress2.memoizedState);
          "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308);
          nextProps = true;
        } else if (null === current) {
          context = workInProgress2.stateNode;
          var unresolvedOldProps = workInProgress2.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
          context.props = oldProps;
          var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
          contextType = emptyContextObject;
          "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
          var getDerivedStateFromProps = Component.getDerivedStateFromProps;
          contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
          unresolvedOldProps = workInProgress2.pendingProps !== unresolvedOldProps;
          contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(
            workInProgress2,
            context,
            nextProps,
            contextType
          );
          hasForceUpdate = false;
          var oldState = workInProgress2.memoizedState;
          context.state = oldState;
          processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
          suspendIfUpdateReadFromEntangledAsyncAction();
          oldContext = workInProgress2.memoizedState;
          unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(
            workInProgress2,
            Component,
            getDerivedStateFromProps,
            nextProps
          ), oldContext = workInProgress2.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(
            workInProgress2,
            Component,
            oldProps,
            nextProps,
            oldState,
            oldContext,
            contextType
          )) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), nextProps = false);
        } else {
          context = workInProgress2.stateNode;
          cloneUpdateQueue(current, workInProgress2);
          contextType = workInProgress2.memoizedProps;
          contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
          context.props = contextType$jscomp$0;
          getDerivedStateFromProps = workInProgress2.pendingProps;
          oldState = context.context;
          oldContext = Component.contextType;
          oldProps = emptyContextObject;
          "object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
          unresolvedOldProps = Component.getDerivedStateFromProps;
          (oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(
            workInProgress2,
            context,
            nextProps,
            oldProps
          );
          hasForceUpdate = false;
          oldState = workInProgress2.memoizedState;
          context.state = oldState;
          processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
          suspendIfUpdateReadFromEntangledAsyncAction();
          var newState = workInProgress2.memoizedState;
          contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(
            workInProgress2,
            Component,
            unresolvedOldProps,
            nextProps
          ), newState = workInProgress2.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(
            workInProgress2,
            Component,
            contextType$jscomp$0,
            nextProps,
            oldState,
            newState,
            oldProps
          ) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(
            nextProps,
            newState,
            oldProps
          )), "function" === typeof context.componentDidUpdate && (workInProgress2.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress2.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), nextProps = false);
        }
        context = nextProps;
        markRef(current, workInProgress2);
        nextProps = 0 !== (workInProgress2.flags & 128);
        context || nextProps ? (context = workInProgress2.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress2.flags |= 1, null !== current && nextProps ? (workInProgress2.child = reconcileChildFibers(
          workInProgress2,
          current.child,
          null,
          renderLanes2
        ), workInProgress2.child = reconcileChildFibers(
          workInProgress2,
          null,
          Component,
          renderLanes2
        )) : reconcileChildren(current, workInProgress2, Component, renderLanes2), workInProgress2.memoizedState = context.state, current = workInProgress2.child) : current = bailoutOnAlreadyFinishedWork(
          current,
          workInProgress2,
          renderLanes2
        );
        return current;
      }
      function mountHostRootWithoutHydrating(current, workInProgress2, nextChildren, renderLanes2) {
        resetHydrationState();
        workInProgress2.flags |= 256;
        reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
        return workInProgress2.child;
      }
      var SUSPENDED_MARKER = {
        dehydrated: null,
        treeContext: null,
        retryLane: 0,
        hydrationErrors: null
      };
      function mountSuspenseOffscreenState(renderLanes2) {
        return { baseLanes: renderLanes2, cachePool: getSuspendedCache() };
      }
      function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes2) {
        current = null !== current ? current.childLanes & ~renderLanes2 : 0;
        primaryTreeDidDefer && (current |= workInProgressDeferredLane);
        return current;
      }
      function updateSuspenseComponent(current, workInProgress2, renderLanes2) {
        var nextProps = workInProgress2.pendingProps, showFallback = false, didSuspend = 0 !== (workInProgress2.flags & 128), JSCompiler_temp;
        (JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? false : 0 !== (suspenseStackCursor.current & 2));
        JSCompiler_temp && (showFallback = true, workInProgress2.flags &= -129);
        JSCompiler_temp = 0 !== (workInProgress2.flags & 32);
        workInProgress2.flags &= -33;
        if (null === current) {
          if (isHydrating) {
            showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress2) : reuseSuspenseHandlerOnStack();
            (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
              current,
              rootOrSingletonContext
            ), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
              dehydrated: current,
              treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
              retryLane: 536870912,
              hydrationErrors: null
            }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
            if (null === current) throw throwOnHydrationMismatch(workInProgress2);
            isSuspenseInstanceFallback(current) ? workInProgress2.lanes = 32 : workInProgress2.lanes = 536870912;
            return null;
          }
          didSuspend = nextProps.children;
          nextProps = nextProps.fallback;
          if (showFallback)
            return reuseSuspenseHandlerOnStack(), showFallback = workInProgress2.mode, didSuspend = mountWorkInProgressOffscreenFiber(
              { mode: "hidden", children: didSuspend },
              showFallback
            ), nextProps = createFiberFromFragment(
              nextProps,
              showFallback,
              renderLanes2,
              null
            ), didSuspend.return = workInProgress2, nextProps.return = workInProgress2, didSuspend.sibling = nextProps, workInProgress2.child = didSuspend, nextProps = workInProgress2.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2), nextProps.childLanes = getRemainingWorkInPrimaryTree(
              current,
              JSCompiler_temp,
              renderLanes2
            ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
          pushPrimaryTreeSuspenseHandler(workInProgress2);
          return mountSuspensePrimaryChildren(workInProgress2, didSuspend);
        }
        var prevState = current.memoizedState;
        if (null !== prevState) {
          var dehydrated$96 = prevState.dehydrated;
          if (null !== dehydrated$96)
            return updateDehydratedSuspenseComponent(
              current,
              workInProgress2,
              didSuspend,
              JSCompiler_temp,
              nextProps,
              dehydrated$96,
              prevState,
              renderLanes2
            );
        }
        if (showFallback)
          return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress2.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
            mode: "hidden",
            children: nextProps.children
          }), nextProps.subtreeFlags = prevState.subtreeFlags & 1206910976, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(
            showFallback,
            didSuspend,
            renderLanes2,
            null
          ), showFallback.flags |= 2), showFallback.return = workInProgress2, nextProps.return = workInProgress2, nextProps.sibling = showFallback, workInProgress2.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress2.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes2) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? { parent: prevState, pool: prevState } : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
            baseLanes: showFallback.baseLanes | renderLanes2,
            cachePool: didSuspend
          }), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(
            current,
            JSCompiler_temp,
            renderLanes2
          ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
        pushPrimaryTreeSuspenseHandler(workInProgress2);
        renderLanes2 = current.child;
        current = renderLanes2.sibling;
        renderLanes2 = createWorkInProgress(renderLanes2, {
          mode: "visible",
          children: nextProps.children
        });
        renderLanes2.return = workInProgress2;
        renderLanes2.sibling = null;
        null !== current && (JSCompiler_temp = workInProgress2.deletions, null === JSCompiler_temp ? (workInProgress2.deletions = [current], workInProgress2.flags |= 16) : JSCompiler_temp.push(current));
        workInProgress2.child = renderLanes2;
        workInProgress2.memoizedState = null;
        return renderLanes2;
      }
      function mountSuspensePrimaryChildren(workInProgress2, primaryChildren) {
        primaryChildren = mountWorkInProgressOffscreenFiber(
          { mode: "visible", children: primaryChildren },
          workInProgress2.mode
        );
        primaryChildren.return = workInProgress2;
        return workInProgress2.child = primaryChildren;
      }
      function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
        offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
        offscreenProps.lanes = 0;
        return offscreenProps;
      }
      function retrySuspenseComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
        reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
        current = mountSuspensePrimaryChildren(
          workInProgress2,
          workInProgress2.pendingProps.children
        );
        current.flags |= 2;
        workInProgress2.memoizedState = null;
        return current;
      }
      function updateDehydratedSuspenseComponent(current, workInProgress2, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes2) {
        if (didSuspend) {
          if (workInProgress2.flags & 256)
            return pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags &= -257, retrySuspenseComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          if (null !== workInProgress2.memoizedState)
            return reuseSuspenseHandlerOnStack(), workInProgress2.child = current.child, workInProgress2.flags |= 128, null;
          reuseSuspenseHandlerOnStack();
          suspenseInstance = nextProps.fallback;
          suspenseState = workInProgress2.mode;
          nextProps = mountWorkInProgressOffscreenFiber(
            { mode: "visible", children: nextProps.children },
            suspenseState
          );
          suspenseInstance = createFiberFromFragment(
            suspenseInstance,
            suspenseState,
            renderLanes2,
            null
          );
          suspenseInstance.flags |= 2;
          nextProps.return = workInProgress2;
          suspenseInstance.return = workInProgress2;
          nextProps.sibling = suspenseInstance;
          workInProgress2.child = nextProps;
          reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
          nextProps = workInProgress2.child;
          nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2);
          nextProps.childLanes = getRemainingWorkInPrimaryTree(
            current,
            didPrimaryChildrenDefer,
            renderLanes2
          );
          workInProgress2.memoizedState = SUSPENDED_MARKER;
          return bailoutOffscreenComponent(null, nextProps);
        }
        pushPrimaryTreeSuspenseHandler(workInProgress2);
        if (isSuspenseInstanceFallback(suspenseInstance)) {
          didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
          if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
          didPrimaryChildrenDefer = digest;
          "" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({ value: nextProps, source: null, stack: null }));
          return retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        }
        didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false);
        didPrimaryChildrenDefer = 0 !== (renderLanes2 & current.childLanes);
        if (didReceiveUpdate || didPrimaryChildrenDefer) {
          if (null !== currentTreeHiddenStackCursor.current)
            return retrySuspenseComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          didPrimaryChildrenDefer = workInProgressRoot;
          if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(
            didPrimaryChildrenDefer,
            renderLanes2
          ), 0 !== nextProps && nextProps !== suspenseState.retryLane))
            throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
          isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
          return retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        }
        if (isSuspenseInstancePending(suspenseInstance))
          return workInProgress2.flags |= 192, workInProgress2.child = current.child, null;
        current = suspenseState.treeContext;
        nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
        hydrationParentFiber = workInProgress2;
        isHydrating = true;
        hydrationErrors = null;
        rootOrSingletonContext = false;
        null !== current && restoreSuspendedTreeContext(workInProgress2, current);
        workInProgress2 = mountSuspensePrimaryChildren(
          workInProgress2,
          nextProps.children
        );
        workInProgress2.flags |= 134221824;
        return workInProgress2;
      }
      function scheduleSuspenseWorkOnFiber(fiber, renderLanes2, propagationRoot) {
        fiber.lanes |= renderLanes2;
        var alternate = fiber.alternate;
        null !== alternate && (alternate.lanes |= renderLanes2);
        scheduleContextWorkOnParentPath(fiber.return, renderLanes2, propagationRoot);
      }
      function findLastContentRow(firstChild) {
        for (var lastContentRow = null; null !== firstChild; ) {
          var currentRow = firstChild.alternate;
          null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
          firstChild = firstChild.sibling;
        }
        return lastContentRow;
      }
      function initSuspenseListRenderState(workInProgress2, isBackwards, tail, lastContentRow, tailMode, treeForkCount2) {
        var renderState = workInProgress2.memoizedState;
        null === renderState ? workInProgress2.memoizedState = {
          isBackwards,
          rendering: null,
          renderingStartTime: 0,
          last: lastContentRow,
          tail,
          tailMode,
          treeForkCount: treeForkCount2
        } : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount2);
      }
      function reverseChildren(fiber) {
        var row = fiber.child;
        for (fiber.child = null; null !== row; ) {
          var nextRow = row.sibling;
          row.sibling = fiber.child;
          fiber.child = row;
          row = nextRow;
        }
      }
      function updateSuspenseListComponent(current, workInProgress2, renderLanes2) {
        var nextProps = workInProgress2.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
        nextProps = nextProps.children;
        var suspenseContext = suspenseStackCursor.current;
        if (workInProgress2.flags & 128)
          return pushSuspenseListContext(workInProgress2, suspenseContext), null;
        var shouldForceFallback = 0 !== (suspenseContext & 2);
        shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress2.flags |= 128) : suspenseContext &= 1;
        pushSuspenseListContext(workInProgress2, suspenseContext);
        "backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress2, nextProps, renderLanes2), reverseChildren(current)) : reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
        nextProps = isHydrating ? treeForkCount : 0;
        if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128))
          a: for (current = workInProgress2.child; null !== current; ) {
            if (13 === current.tag)
              null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
            else if (19 === current.tag)
              scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
            else if (null !== current.child) {
              current.child.return = current;
              current = current.child;
              continue;
            }
            if (current === workInProgress2) break a;
            for (; null === current.sibling; ) {
              if (null === current.return || current.return === workInProgress2)
                break a;
              current = current.return;
            }
            current.sibling.return = current.return;
            current = current.sibling;
          }
        switch (revealOrder) {
          case "backwards":
            renderLanes2 = findLastContentRow(workInProgress2.child);
            null === renderLanes2 ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null, reverseChildren(workInProgress2));
            initSuspenseListRenderState(
              workInProgress2,
              true,
              revealOrder,
              null,
              tailMode,
              nextProps
            );
            break;
          case "unstable_legacy-backwards":
            renderLanes2 = null;
            revealOrder = workInProgress2.child;
            for (workInProgress2.child = null; null !== revealOrder; ) {
              current = revealOrder.alternate;
              if (null !== current && null === findFirstSuspended(current)) {
                workInProgress2.child = revealOrder;
                break;
              }
              current = revealOrder.sibling;
              revealOrder.sibling = renderLanes2;
              renderLanes2 = revealOrder;
              revealOrder = current;
            }
            initSuspenseListRenderState(
              workInProgress2,
              true,
              renderLanes2,
              null,
              tailMode,
              nextProps
            );
            break;
          case "together":
            initSuspenseListRenderState(
              workInProgress2,
              false,
              null,
              null,
              void 0,
              nextProps
            );
            break;
          case "independent":
            workInProgress2.memoizedState = null;
            break;
          default:
            renderLanes2 = findLastContentRow(workInProgress2.child), null === renderLanes2 ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null), initSuspenseListRenderState(
              workInProgress2,
              false,
              revealOrder,
              renderLanes2,
              tailMode,
              nextProps
            );
        }
        return workInProgress2.child;
      }
      function updateContextProvider(current, workInProgress2, renderLanes2) {
        var newProps = workInProgress2.pendingProps;
        pushProvider(workInProgress2, workInProgress2.type, newProps.value);
        reconcileChildren(current, workInProgress2, newProps.children, renderLanes2);
        return workInProgress2.child;
      }
      function bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2) {
        null !== current && (workInProgress2.dependencies = current.dependencies);
        workInProgressRootSkippedLanes |= workInProgress2.lanes;
        if (0 === (renderLanes2 & workInProgress2.childLanes))
          if (null !== current) {
            if (propagateParentContextChanges(
              current,
              workInProgress2,
              renderLanes2,
              false
            ), 0 === (renderLanes2 & workInProgress2.childLanes))
              return null;
          } else return null;
        if (null !== current && workInProgress2.child !== current.child)
          throw Error(formatProdErrorMessage(153));
        if (null !== workInProgress2.child) {
          current = workInProgress2.child;
          renderLanes2 = createWorkInProgress(current, current.pendingProps);
          workInProgress2.child = renderLanes2;
          for (renderLanes2.return = workInProgress2; null !== current.sibling; )
            current = current.sibling, renderLanes2 = renderLanes2.sibling = createWorkInProgress(current, current.pendingProps), renderLanes2.return = workInProgress2;
          renderLanes2.sibling = null;
        }
        return workInProgress2.child;
      }
      function checkScheduledUpdateOrContext(current, renderLanes2) {
        if (0 !== (current.lanes & renderLanes2)) return true;
        current = current.dependencies;
        return null !== current && checkIfContextChanged(current) ? true : false;
      }
      function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress2, renderLanes2) {
        switch (workInProgress2.tag) {
          case 3:
            pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
            pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
            resetHydrationState();
            break;
          case 27:
          case 5:
            pushHostContext(workInProgress2);
            break;
          case 4:
            pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
            break;
          case 10:
            pushProvider(
              workInProgress2,
              workInProgress2.type,
              workInProgress2.memoizedProps.value
            );
            break;
          case 31:
            if (null !== workInProgress2.memoizedState)
              return workInProgress2.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress2), null;
            break;
          case 13:
            var state$108 = workInProgress2.memoizedState;
            if (null !== state$108) {
              if (null !== state$108.dehydrated)
                return pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags |= 128, null;
              state$108 = propagateParentContextChanges(
                current,
                workInProgress2,
                renderLanes2,
                false
              );
              var primaryChildLanes = workInProgress2.child.childLanes;
              if (state$108 || 0 !== (renderLanes2 & primaryChildLanes))
                return updateSuspenseComponent(current, workInProgress2, renderLanes2);
              pushPrimaryTreeSuspenseHandler(workInProgress2);
              current = bailoutOnAlreadyFinishedWork(
                current,
                workInProgress2,
                renderLanes2
              );
              return null !== current ? current.sibling : null;
            }
            pushPrimaryTreeSuspenseHandler(workInProgress2);
            break;
          case 19:
            if (workInProgress2.flags & 128)
              return updateSuspenseListComponent(
                current,
                workInProgress2,
                renderLanes2
              );
            primaryChildLanes = 0 !== (current.flags & 128);
            state$108 = 0 !== (renderLanes2 & workInProgress2.childLanes);
            state$108 || (propagateParentContextChanges(
              current,
              workInProgress2,
              renderLanes2,
              false
            ), state$108 = 0 !== (renderLanes2 & workInProgress2.childLanes));
            if (primaryChildLanes) {
              if (state$108)
                return updateSuspenseListComponent(
                  current,
                  workInProgress2,
                  renderLanes2
                );
              workInProgress2.flags |= 128;
            }
            primaryChildLanes = workInProgress2.memoizedState;
            null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
            pushSuspenseListContext(workInProgress2, suspenseStackCursor.current);
            if (state$108) break;
            else return null;
          case 22:
            return workInProgress2.lanes = 0, updateOffscreenComponent(
              current,
              workInProgress2,
              renderLanes2,
              workInProgress2.pendingProps
            );
          case 24:
            pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
        }
        return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      }
      function beginWork(current, workInProgress2, renderLanes2) {
        if (null !== current)
          if (current.memoizedProps !== workInProgress2.pendingProps)
            didReceiveUpdate = true;
          else {
            if (!checkScheduledUpdateOrContext(current, renderLanes2) && 0 === (workInProgress2.flags & 128))
              return didReceiveUpdate = false, attemptEarlyBailoutIfNoScheduledUpdate(
                current,
                workInProgress2,
                renderLanes2
              );
            didReceiveUpdate = 0 !== (current.flags & 131072) ? true : false;
          }
        else
          didReceiveUpdate = false, isHydrating && 0 !== (workInProgress2.flags & 1048576) && pushTreeId(workInProgress2, treeForkCount, workInProgress2.index);
        workInProgress2.lanes = 0;
        switch (workInProgress2.tag) {
          case 16:
            a: {
              var props = workInProgress2.pendingProps;
              current = resolveLazy(workInProgress2.elementType);
              workInProgress2.type = current;
              if ("function" === typeof current)
                shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress2.tag = 1, workInProgress2 = updateClassComponent(
                  null,
                  workInProgress2,
                  current,
                  props,
                  renderLanes2
                )) : (workInProgress2.tag = 0, workInProgress2 = updateFunctionComponent(
                  null,
                  workInProgress2,
                  current,
                  props,
                  renderLanes2
                ));
              else {
                if (void 0 !== current && null !== current) {
                  var $$typeof = current.$$typeof;
                  if ($$typeof === REACT_FORWARD_REF_TYPE) {
                    workInProgress2.tag = 11;
                    workInProgress2 = updateForwardRef(
                      null,
                      workInProgress2,
                      current,
                      props,
                      renderLanes2
                    );
                    break a;
                  } else if ($$typeof === REACT_MEMO_TYPE) {
                    workInProgress2.tag = 14;
                    workInProgress2 = updateMemoComponent(
                      null,
                      workInProgress2,
                      current,
                      props,
                      renderLanes2
                    );
                    break a;
                  } else if ($$typeof === REACT_CONTEXT_TYPE) {
                    workInProgress2.tag = 10;
                    workInProgress2.type = current;
                    workInProgress2 = updateContextProvider(
                      null,
                      workInProgress2,
                      renderLanes2
                    );
                    break a;
                  }
                }
                workInProgress2 = getComponentNameFromType(current) || current;
                throw Error(formatProdErrorMessage(306, workInProgress2, ""));
              }
            }
            return workInProgress2;
          case 0:
            return updateFunctionComponent(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 1:
            return props = workInProgress2.type, $$typeof = resolveClassComponentProps(
              props,
              workInProgress2.pendingProps
            ), updateClassComponent(
              current,
              workInProgress2,
              props,
              $$typeof,
              renderLanes2
            );
          case 3:
            a: {
              pushHostContainer(
                workInProgress2,
                workInProgress2.stateNode.containerInfo
              );
              if (null === current) throw Error(formatProdErrorMessage(387));
              props = workInProgress2.pendingProps;
              var prevState = workInProgress2.memoizedState;
              $$typeof = prevState.element;
              cloneUpdateQueue(current, workInProgress2);
              processUpdateQueue(workInProgress2, props, null, renderLanes2);
              var nextState = workInProgress2.memoizedState;
              props = nextState.cache;
              pushProvider(workInProgress2, CacheContext, props);
              props !== prevState.cache && propagateContextChanges(
                workInProgress2,
                [CacheContext],
                renderLanes2,
                true
              );
              suspendIfUpdateReadFromEntangledAsyncAction();
              props = nextState.element;
              if (prevState.isDehydrated)
                if (prevState = {
                  element: props,
                  isDehydrated: false,
                  cache: nextState.cache
                }, workInProgress2.updateQueue.baseState = prevState, workInProgress2.memoizedState = prevState, workInProgress2.flags & 256) {
                  workInProgress2 = mountHostRootWithoutHydrating(
                    current,
                    workInProgress2,
                    props,
                    renderLanes2
                  );
                  break a;
                } else if (props !== $$typeof) {
                  $$typeof = createCapturedValueAtFiber(
                    Error(formatProdErrorMessage(424)),
                    workInProgress2
                  );
                  queueHydrationError($$typeof);
                  workInProgress2 = mountHostRootWithoutHydrating(
                    current,
                    workInProgress2,
                    props,
                    renderLanes2
                  );
                  break a;
                } else {
                  current = workInProgress2.stateNode.containerInfo;
                  switch (current.nodeType) {
                    case 9:
                      current = current.body;
                      break;
                    default:
                      current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
                  }
                  nextHydratableInstance = getNextHydratable(current.firstChild);
                  hydrationParentFiber = workInProgress2;
                  isHydrating = true;
                  hydrationErrors = null;
                  rootOrSingletonContext = true;
                  renderLanes2 = mountChildFibers(
                    workInProgress2,
                    null,
                    props,
                    renderLanes2
                  );
                  for (workInProgress2.child = renderLanes2; renderLanes2; )
                    renderLanes2.flags = renderLanes2.flags & -3 | 134221824, renderLanes2 = renderLanes2.sibling;
                }
              else {
                resetHydrationState();
                if (props === $$typeof) {
                  workInProgress2 = bailoutOnAlreadyFinishedWork(
                    current,
                    workInProgress2,
                    renderLanes2
                  );
                  break a;
                }
                reconcileChildren(current, workInProgress2, props, renderLanes2);
              }
              workInProgress2 = workInProgress2.child;
            }
            return workInProgress2;
          case 26:
            return markRef(current, workInProgress2), null === current ? (renderLanes2 = getResource(
              workInProgress2.type,
              null,
              workInProgress2.pendingProps,
              null
            )) ? workInProgress2.memoizedState = renderLanes2 : isHydrating || (workInProgress2.stateNode = createHoistableInstance(
              workInProgress2.type,
              workInProgress2.pendingProps,
              rootInstanceStackCursor.current,
              workInProgress2
            )) : workInProgress2.memoizedState = getResource(
              workInProgress2.type,
              current.memoizedProps,
              workInProgress2.pendingProps,
              current.memoizedState
            ), null;
          case 27:
            return pushHostContext(workInProgress2), null === current && isHydrating && (props = workInProgress2.stateNode = resolveSingletonInstance(
              workInProgress2.type,
              workInProgress2.pendingProps,
              rootInstanceStackCursor.current
            ), hydrationParentFiber = workInProgress2, rootOrSingletonContext = true, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress2.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), markRef(current, workInProgress2), null === current && (workInProgress2.flags |= 4194304), workInProgress2.child;
          case 5:
            if (null === current && isHydrating) {
              if ($$typeof = props = nextHydratableInstance)
                props = canHydrateInstance(
                  props,
                  workInProgress2.type,
                  workInProgress2.pendingProps,
                  rootOrSingletonContext
                ), null !== props ? (workInProgress2.stateNode = props, hydrationParentFiber = workInProgress2, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = false, $$typeof = true) : $$typeof = false;
              $$typeof || throwOnHydrationMismatch(workInProgress2);
            }
            pushHostContext(workInProgress2);
            $$typeof = workInProgress2.type;
            prevState = workInProgress2.pendingProps;
            nextState = null !== current ? current.memoizedProps : null;
            props = prevState.children;
            shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress2.flags |= 32);
            null !== workInProgress2.memoizedState && ($$typeof = renderWithHooks(
              current,
              workInProgress2,
              TransitionAwareHostComponent,
              null,
              null,
              renderLanes2
            ), HostTransitionContext._currentValue = $$typeof);
            markRef(current, workInProgress2);
            reconcileChildren(current, workInProgress2, props, renderLanes2);
            return workInProgress2.child;
          case 6:
            if (null === current && isHydrating) {
              if (current = renderLanes2 = nextHydratableInstance)
                renderLanes2 = canHydrateTextInstance(
                  renderLanes2,
                  workInProgress2.pendingProps,
                  rootOrSingletonContext
                ), null !== renderLanes2 ? (workInProgress2.stateNode = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null, current = true) : current = false;
              current || throwOnHydrationMismatch(workInProgress2);
            }
            return null;
          case 13:
            return updateSuspenseComponent(current, workInProgress2, renderLanes2);
          case 4:
            return pushHostContainer(
              workInProgress2,
              workInProgress2.stateNode.containerInfo
            ), props = workInProgress2.pendingProps, null === current ? workInProgress2.child = reconcileChildFibers(
              workInProgress2,
              null,
              props,
              renderLanes2
            ) : reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
          case 11:
            return updateForwardRef(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 7:
            return props = workInProgress2.pendingProps, markRef(current, workInProgress2), reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
          case 8:
            return reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), workInProgress2.child;
          case 12:
            return reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), workInProgress2.child;
          case 10:
            return updateContextProvider(current, workInProgress2, renderLanes2);
          case 9:
            return $$typeof = workInProgress2.type._context, props = workInProgress2.pendingProps.children, prepareToReadContext(workInProgress2), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
          case 14:
            return updateMemoComponent(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 15:
            return updateSimpleMemoComponent(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 19:
            return updateSuspenseListComponent(current, workInProgress2, renderLanes2);
          case 31:
            return updateActivityComponent(current, workInProgress2, renderLanes2);
          case 22:
            return updateOffscreenComponent(
              current,
              workInProgress2,
              renderLanes2,
              workInProgress2.pendingProps
            );
          case 24:
            return prepareToReadContext(workInProgress2), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes2), $$typeof = prevState), workInProgress2.memoizedState = { parent: props, cache: $$typeof }, initializeUpdateQueue(workInProgress2), pushProvider(workInProgress2, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes2) && (cloneUpdateQueue(current, workInProgress2), processUpdateQueue(workInProgress2, null, null, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress2.memoizedState, $$typeof.parent !== props ? ($$typeof = { parent: props, cache: props }, workInProgress2.memoizedState = $$typeof, 0 === workInProgress2.lanes && (workInProgress2.memoizedState = workInProgress2.updateQueue.baseState = $$typeof), pushProvider(workInProgress2, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress2, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(
              workInProgress2,
              [CacheContext],
              renderLanes2,
              true
            ))), reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), workInProgress2.child;
          case 30:
            return null === workInProgress2.stateNode && (workInProgress2.stateNode = {
              autoName: null,
              paired: null,
              clones: null,
              ref: null
            }), props = workInProgress2.pendingProps, null != props.name && "auto" !== props.name ? workInProgress2.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress2), null !== current && current.memoizedProps.name !== props.name ? workInProgress2.flags |= 4194816 : markRef(current, workInProgress2), reconcileChildren(current, workInProgress2, props.children, renderLanes2), workInProgress2.child;
          case 29:
            throw workInProgress2.pendingProps;
        }
        throw Error(formatProdErrorMessage(156, workInProgress2.tag));
      }
      function markUpdate(workInProgress2) {
        workInProgress2.flags |= 4;
      }
      function preloadInstanceAndSuspendIfNeeded(workInProgress2, type, oldProps, newProps, renderLanes2) {
        var JSCompiler_temp;
        if (JSCompiler_temp = 0 !== (workInProgress2.mode & 32))
          JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
        if (JSCompiler_temp) {
          if (workInProgress2.flags |= 16777216, (renderLanes2 & 335544128) === renderLanes2)
            if (workInProgress2.stateNode.complete) workInProgress2.flags |= 8192;
            else if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
            else
              throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
        } else workInProgress2.flags &= -16777217;
      }
      function preloadResourceAndSuspendIfNeeded(workInProgress2, resource) {
        if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4))
          workInProgress2.flags &= -16777217;
        else if (workInProgress2.flags |= 16777216, !preloadResource(resource))
          if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
          else
            throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
      }
      function scheduleRetryEffect(workInProgress2, retryQueue) {
        null !== retryQueue && (workInProgress2.flags |= 4);
        workInProgress2.flags & 16384 && (retryQueue = 22 !== workInProgress2.tag ? claimNextRetryLane() : 536870912, workInProgress2.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
      }
      function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
        if (!isHydrating)
          switch (renderState.tailMode) {
            case "visible":
              break;
            case "collapsed":
              for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode; )
                null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
              null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
              break;
            default:
              hasRenderedATailFallback = renderState.tail;
              for (tailNode = null; null !== hasRenderedATailFallback; )
                null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
              null === tailNode ? renderState.tail = null : tailNode.sibling = null;
          }
      }
      function bubbleProperties(completedWork) {
        var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
        if (didBailout)
          for (var child$113 = completedWork.child; null !== child$113; )
            newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 1206910976, subtreeFlags |= child$113.flags & 1206910976, child$113.return = completedWork, child$113 = child$113.sibling;
        else
          for (child$113 = completedWork.child; null !== child$113; )
            newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
        completedWork.subtreeFlags |= subtreeFlags;
        completedWork.childLanes = newChildLanes;
        return didBailout;
      }
      function completeWork(current, workInProgress2, renderLanes2) {
        var newProps = workInProgress2.pendingProps;
        popTreeContext(workInProgress2);
        switch (workInProgress2.tag) {
          case 16:
          case 15:
          case 0:
          case 11:
          case 7:
          case 8:
          case 12:
          case 9:
          case 14:
            return bubbleProperties(workInProgress2), null;
          case 1:
            return bubbleProperties(workInProgress2), null;
          case 3:
            renderLanes2 = workInProgress2.stateNode;
            newProps = null;
            null !== current && (newProps = current.memoizedState.cache);
            workInProgress2.memoizedState.cache !== newProps && (workInProgress2.flags |= 2048);
            popProvider(CacheContext);
            popHostContainer();
            renderLanes2.pendingContext && (renderLanes2.context = renderLanes2.pendingContext, renderLanes2.pendingContext = null);
            if (null === current || null === current.child)
              popHydrationState(workInProgress2) ? markUpdate(workInProgress2) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress2.flags & 256) || (workInProgress2.flags |= 1024, upgradeHydrationErrorsToRecoverable());
            bubbleProperties(workInProgress2);
            return null;
          case 26:
            var type = workInProgress2.type, nextResource = workInProgress2.memoizedState;
            null === current ? (markUpdate(workInProgress2), null !== nextResource ? (bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
              workInProgress2,
              type,
              null,
              newProps,
              renderLanes2
            ))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), workInProgress2.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
              workInProgress2,
              type,
              current,
              newProps,
              renderLanes2
            ));
            return null;
          case 27:
            popHostContext(workInProgress2);
            renderLanes2 = rootInstanceStackCursor.current;
            type = workInProgress2.type;
            if (null !== current && null != workInProgress2.stateNode)
              current.memoizedProps !== newProps && markUpdate(workInProgress2);
            else {
              if (!newProps) {
                if (null === workInProgress2.stateNode)
                  throw Error(formatProdErrorMessage(166));
                bubbleProperties(workInProgress2);
                workInProgress2.subtreeFlags &= -33554433;
                return null;
              }
              current = contextStackCursor.current;
              popHydrationState(workInProgress2) ? prepareToHydrateHostInstance(workInProgress2, current) : (current = resolveSingletonInstance(type, newProps, renderLanes2), workInProgress2.stateNode = current, markUpdate(workInProgress2));
            }
            bubbleProperties(workInProgress2);
            workInProgress2.subtreeFlags &= -33554433;
            return null;
          case 5:
            popHostContext(workInProgress2);
            type = workInProgress2.type;
            if (null !== current && null != workInProgress2.stateNode)
              current.memoizedProps !== newProps && markUpdate(workInProgress2);
            else {
              if (!newProps) {
                if (null === workInProgress2.stateNode)
                  throw Error(formatProdErrorMessage(166));
                bubbleProperties(workInProgress2);
                workInProgress2.subtreeFlags &= -33554433;
                return null;
              }
              nextResource = contextStackCursor.current;
              if (popHydrationState(workInProgress2))
                prepareToHydrateHostInstance(workInProgress2, nextResource);
              else {
                var ownerDocument = getOwnerDocumentFromRootContainer(
                  rootInstanceStackCursor.current
                );
                switch (nextResource) {
                  case 1:
                    nextResource = ownerDocument.createElementNS(
                      "http://www.w3.org/2000/svg",
                      type
                    );
                    break;
                  case 2:
                    nextResource = ownerDocument.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      type
                    );
                    break;
                  default:
                    switch (type) {
                      case "svg":
                        nextResource = ownerDocument.createElementNS(
                          "http://www.w3.org/2000/svg",
                          type
                        );
                        break;
                      case "math":
                        nextResource = ownerDocument.createElementNS(
                          "http://www.w3.org/1998/Math/MathML",
                          type
                        );
                        break;
                      case "script":
                        nextResource = ownerDocument.createElement("div");
                        nextResource.innerHTML = "<script><\/script>";
                        nextResource = nextResource.removeChild(
                          nextResource.firstChild
                        );
                        break;
                      case "select":
                        nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", {
                          is: newProps.is
                        }) : ownerDocument.createElement("select");
                        newProps.multiple ? nextResource.multiple = true : newProps.size && (nextResource.size = newProps.size);
                        break;
                      default:
                        nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
                    }
                }
                nextResource[internalInstanceKey] = workInProgress2;
                nextResource[internalPropsKey] = newProps;
                a: for (ownerDocument = workInProgress2.child; null !== ownerDocument; ) {
                  if (5 === ownerDocument.tag || 6 === ownerDocument.tag)
                    nextResource.appendChild(ownerDocument.stateNode);
                  else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
                    ownerDocument.child.return = ownerDocument;
                    ownerDocument = ownerDocument.child;
                    continue;
                  }
                  if (ownerDocument === workInProgress2) break a;
                  for (; null === ownerDocument.sibling; ) {
                    if (null === ownerDocument.return || ownerDocument.return === workInProgress2)
                      break a;
                    ownerDocument = ownerDocument.return;
                  }
                  ownerDocument.sibling.return = ownerDocument.return;
                  ownerDocument = ownerDocument.sibling;
                }
                workInProgress2.stateNode = nextResource;
                a: switch (setInitialProperties(nextResource, type, newProps), type) {
                  case "button":
                  case "input":
                  case "select":
                  case "textarea":
                    newProps = !!newProps.autoFocus;
                    break a;
                  case "img":
                    newProps = true;
                    break a;
                  default:
                    newProps = false;
                }
                newProps && markUpdate(workInProgress2);
              }
            }
            bubbleProperties(workInProgress2);
            workInProgress2.subtreeFlags &= -33554433;
            preloadInstanceAndSuspendIfNeeded(
              workInProgress2,
              workInProgress2.type,
              null === current ? null : current.memoizedProps,
              workInProgress2.pendingProps,
              renderLanes2
            );
            return null;
          case 6:
            if (current && null != workInProgress2.stateNode)
              current.memoizedProps !== newProps && markUpdate(workInProgress2);
            else {
              if ("string" !== typeof newProps && null === workInProgress2.stateNode)
                throw Error(formatProdErrorMessage(166));
              current = rootInstanceStackCursor.current;
              if (popHydrationState(workInProgress2)) {
                current = workInProgress2.stateNode;
                renderLanes2 = workInProgress2.memoizedProps;
                newProps = null;
                type = hydrationParentFiber;
                if (null !== type)
                  switch (type.tag) {
                    case 27:
                    case 5:
                      newProps = type.memoizedProps;
                  }
                current[internalInstanceKey] = workInProgress2;
                current = current.nodeValue === renderLanes2 || null !== newProps && true === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes2) ? true : false;
                current || throwOnHydrationMismatch(workInProgress2, true);
              } else
                current = getOwnerDocumentFromRootContainer(current).createTextNode(
                  newProps
                ), current[internalInstanceKey] = workInProgress2, workInProgress2.stateNode = current;
            }
            bubbleProperties(workInProgress2);
            return null;
          case 31:
            renderLanes2 = workInProgress2.memoizedState;
            if (null === current || null !== current.memoizedState) {
              newProps = popHydrationState(workInProgress2);
              if (null !== renderLanes2) {
                if (null === current) {
                  if (!newProps) throw Error(formatProdErrorMessage(318));
                  current = workInProgress2.memoizedState;
                  current = null !== current ? current.dehydrated : null;
                  if (!current) throw Error(formatProdErrorMessage(557));
                  current[internalInstanceKey] = workInProgress2;
                } else
                  resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
                bubbleProperties(workInProgress2);
                current = false;
              } else
                renderLanes2 = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes2), current = true;
              if (!current) {
                if (workInProgress2.flags & 256)
                  return popSuspenseHandler(workInProgress2), workInProgress2;
                popSuspenseHandler(workInProgress2);
                return null;
              }
              if (0 !== (workInProgress2.flags & 128))
                throw Error(formatProdErrorMessage(558));
            }
            bubbleProperties(workInProgress2);
            return null;
          case 13:
            newProps = workInProgress2.memoizedState;
            if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
              type = popHydrationState(workInProgress2);
              if (null !== newProps && null !== newProps.dehydrated) {
                if (null === current) {
                  if (!type) throw Error(formatProdErrorMessage(318));
                  type = workInProgress2.memoizedState;
                  type = null !== type ? type.dehydrated : null;
                  if (!type) throw Error(formatProdErrorMessage(317));
                  type[internalInstanceKey] = workInProgress2;
                } else
                  resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
                bubbleProperties(workInProgress2);
                type = false;
              } else
                type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = true;
              if (!type) {
                if (workInProgress2.flags & 256)
                  return popSuspenseHandler(workInProgress2), workInProgress2;
                popSuspenseHandler(workInProgress2);
                return null;
              }
            }
            popSuspenseHandler(workInProgress2);
            if (0 !== (workInProgress2.flags & 128))
              return workInProgress2.lanes = renderLanes2, workInProgress2;
            renderLanes2 = null !== newProps;
            current = null !== current && null !== current.memoizedState;
            renderLanes2 && (newProps = workInProgress2.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
            renderLanes2 !== current && renderLanes2 && (workInProgress2.child.flags |= 8192);
            scheduleRetryEffect(workInProgress2, workInProgress2.updateQueue);
            bubbleProperties(workInProgress2);
            return null;
          case 4:
            return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress2.stateNode.containerInfo), workInProgress2.flags |= 67108864, bubbleProperties(workInProgress2), null;
          case 10:
            return popProvider(workInProgress2.type), bubbleProperties(workInProgress2), null;
          case 19:
            popSuspenseListContext(workInProgress2);
            newProps = workInProgress2.memoizedState;
            if (null === newProps) return bubbleProperties(workInProgress2), null;
            type = 0 !== (workInProgress2.flags & 128);
            nextResource = newProps.rendering;
            if (null === nextResource)
              if (type) cutOffTailIfNeeded(newProps, false);
              else {
                if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128))
                  for (current = workInProgress2.child; null !== current; ) {
                    nextResource = findFirstSuspended(current);
                    if (null !== nextResource) {
                      workInProgress2.flags |= 128;
                      cutOffTailIfNeeded(newProps, false);
                      current = nextResource.updateQueue;
                      workInProgress2.updateQueue = current;
                      scheduleRetryEffect(workInProgress2, current);
                      workInProgress2.subtreeFlags = 0;
                      current = renderLanes2;
                      for (renderLanes2 = workInProgress2.child; null !== renderLanes2; )
                        resetWorkInProgress(renderLanes2, current), renderLanes2 = renderLanes2.sibling;
                      pushSuspenseListContext(
                        workInProgress2,
                        suspenseStackCursor.current & 1 | 2
                      );
                      isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount);
                      return workInProgress2.child;
                    }
                    current = current.sibling;
                  }
                null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
              }
            else {
              if (!type)
                if (current = findFirstSuspended(nextResource), null !== current) {
                  if (workInProgress2.flags |= 128, type = true, current = current.updateQueue, workInProgress2.updateQueue = current, scheduleRetryEffect(workInProgress2, current), cutOffTailIfNeeded(newProps, true), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating)
                    return bubbleProperties(workInProgress2), null;
                } else
                  2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes2 && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
              newProps.isBackwards ? (nextResource.sibling = workInProgress2.child, workInProgress2.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress2.child = nextResource, newProps.last = nextResource);
            }
            if (null !== newProps.tail) {
              current = newProps.tail;
              a: {
                for (renderLanes2 = current; null !== renderLanes2; ) {
                  if (null !== renderLanes2.alternate) {
                    renderLanes2 = false;
                    break a;
                  }
                  renderLanes2 = renderLanes2.sibling;
                }
                renderLanes2 = true;
              }
              newProps.rendering = current;
              newProps.tail = current.sibling;
              newProps.renderingStartTime = now();
              current.sibling = null;
              nextResource = suspenseStackCursor.current;
              nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
              "visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes2 || isHydrating ? pushSuspenseListContext(workInProgress2, nextResource) : (renderLanes2 = nextResource, push2(suspenseHandlerStackCursor, workInProgress2), push2(suspenseStackCursor, renderLanes2), null === shellBoundary && (shellBoundary = workInProgress2));
              isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount);
              return current;
            }
            bubbleProperties(workInProgress2);
            return null;
          case 22:
          case 23:
            return popSuspenseHandler(workInProgress2), popHiddenContext(), newProps = null !== workInProgress2.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress2.flags |= 8192) : newProps && (workInProgress2.flags |= 8192), newProps ? 0 !== (renderLanes2 & 536870912) && 0 === (workInProgress2.flags & 128) && (bubbleProperties(workInProgress2), workInProgress2.subtreeFlags & 6 && (workInProgress2.flags |= 8192)) : bubbleProperties(workInProgress2), renderLanes2 = workInProgress2.updateQueue, null !== renderLanes2 && scheduleRetryEffect(workInProgress2, renderLanes2.retryQueue), renderLanes2 = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes2 = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress2.memoizedState && null !== workInProgress2.memoizedState.cachePool && (newProps = workInProgress2.memoizedState.cachePool.pool), newProps !== renderLanes2 && (workInProgress2.flags |= 2048), null !== current && pop(resumedCache), null;
          case 24:
            return renderLanes2 = null, null !== current && (renderLanes2 = current.memoizedState.cache), workInProgress2.memoizedState.cache !== renderLanes2 && (workInProgress2.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress2), null;
          case 25:
            return null;
          case 30:
            return workInProgress2.flags |= 33554432, bubbleProperties(workInProgress2), null;
        }
        throw Error(formatProdErrorMessage(156, workInProgress2.tag));
      }
      function unwindWork(current, workInProgress2) {
        popTreeContext(workInProgress2);
        switch (workInProgress2.tag) {
          case 1:
            return current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 3:
            return popProvider(CacheContext), popHostContainer(), current = workInProgress2.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 26:
          case 27:
          case 5:
            return popHostContext(workInProgress2), null;
          case 31:
            if (null !== workInProgress2.memoizedState) {
              popSuspenseHandler(workInProgress2);
              if (null === workInProgress2.alternate)
                throw Error(formatProdErrorMessage(340));
              resetHydrationState();
            }
            current = workInProgress2.flags;
            return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 13:
            popSuspenseHandler(workInProgress2);
            current = workInProgress2.memoizedState;
            if (null !== current && null !== current.dehydrated) {
              if (null === workInProgress2.alternate)
                throw Error(formatProdErrorMessage(340));
              resetHydrationState();
            }
            current = workInProgress2.flags;
            return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 19:
            return popSuspenseListContext(workInProgress2), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, current = workInProgress2.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress2.flags |= 4, workInProgress2) : null;
          case 4:
            return popHostContainer(), null;
          case 10:
            return popProvider(workInProgress2.type), null;
          case 22:
          case 23:
            return popSuspenseHandler(workInProgress2), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 24:
            return popProvider(CacheContext), null;
          case 25:
            return null;
          default:
            return null;
        }
      }
      function unwindInterruptedWork(current, interruptedWork) {
        popTreeContext(interruptedWork);
        switch (interruptedWork.tag) {
          case 3:
            popProvider(CacheContext);
            popHostContainer();
            break;
          case 26:
          case 27:
          case 5:
            popHostContext(interruptedWork);
            break;
          case 4:
            popHostContainer();
            break;
          case 31:
            null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
            break;
          case 13:
            popSuspenseHandler(interruptedWork);
            break;
          case 19:
            popSuspenseListContext(interruptedWork);
            break;
          case 10:
            popProvider(interruptedWork.type);
            break;
          case 22:
          case 23:
            popSuspenseHandler(interruptedWork);
            popHiddenContext();
            null !== current && pop(resumedCache);
            break;
          case 24:
            popProvider(CacheContext);
        }
      }
      function commitHookEffectListMount(flags, finishedWork) {
        try {
          var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
          if (null !== lastEffect) {
            var firstEffect = lastEffect.next;
            updateQueue = firstEffect;
            do {
              if ((updateQueue.tag & flags) === flags) {
                lastEffect = void 0;
                var create = updateQueue.create, inst = updateQueue.inst;
                lastEffect = create();
                inst.destroy = lastEffect;
              }
              updateQueue = updateQueue.next;
            } while (updateQueue !== firstEffect);
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
        try {
          var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
          if (null !== lastEffect) {
            var firstEffect = lastEffect.next;
            updateQueue = firstEffect;
            do {
              if ((updateQueue.tag & flags) === flags) {
                var inst = updateQueue.inst, destroy = inst.destroy;
                if (void 0 !== destroy) {
                  inst.destroy = void 0;
                  lastEffect = finishedWork;
                  var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
                  try {
                    destroy_();
                  } catch (error) {
                    captureCommitPhaseError(
                      lastEffect,
                      nearestMountedAncestor,
                      error
                    );
                  }
                }
              }
              updateQueue = updateQueue.next;
            } while (updateQueue !== firstEffect);
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function commitClassCallbacks(finishedWork) {
        var updateQueue = finishedWork.updateQueue;
        if (null !== updateQueue) {
          var instance = finishedWork.stateNode;
          try {
            commitCallbacks(updateQueue, instance);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        }
      }
      function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
        instance.props = resolveClassComponentProps(
          current.type,
          current.memoizedProps
        );
        instance.state = current.memoizedState;
        try {
          instance.componentWillUnmount();
        } catch (error) {
          captureCommitPhaseError(current, nearestMountedAncestor, error);
        }
      }
      function safelyAttachRef(current, nearestMountedAncestor) {
        try {
          var ref = current.ref;
          if (null !== ref) {
            switch (current.tag) {
              case 26:
              case 27:
              case 5:
                var instanceToUse = current.stateNode;
                break;
              case 30:
                var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
                if (null === instance.ref || instance.ref.name !== name)
                  instance.ref = createViewTransitionInstance(name);
                instanceToUse = instance.ref;
                break;
              case 7:
                if (null === current.stateNode) {
                  var fragmentInstance = new FragmentInstance(current);
                  traverseVisibleInstancesAndTextInstances(
                    current.child,
                    false,
                    addFragmentHandleToFiber,
                    fragmentInstance,
                    void 0,
                    void 0
                  );
                  current.stateNode = fragmentInstance;
                }
                instanceToUse = current.stateNode;
                break;
              default:
                instanceToUse = current.stateNode;
            }
            "function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
          }
        } catch (error) {
          captureCommitPhaseError(current, nearestMountedAncestor, error);
        }
      }
      function safelyDetachRef(current, nearestMountedAncestor) {
        var ref = current.ref, refCleanup = current.refCleanup;
        if (null !== ref)
          if ("function" === typeof refCleanup)
            try {
              refCleanup();
            } catch (error) {
              captureCommitPhaseError(current, nearestMountedAncestor, error);
            } finally {
              current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
            }
          else if ("function" === typeof ref)
            try {
              ref(null);
            } catch (error$148) {
              captureCommitPhaseError(current, nearestMountedAncestor, error$148);
            }
          else ref.current = null;
      }
      function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
        if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances)
          for (var i = 0; i < parentFragmentInstances.length; i++)
            commitNewChildToFragmentInstance(
              fiber.stateNode,
              parentFragmentInstances[i]
            );
      }
      function commitFragmentInstanceInsertionEffects(fiber) {
        for (var parent = fiber.return; null !== parent; ) {
          isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
          if (isFragmentInstanceHostBoundary(parent)) break;
          parent = parent.return;
        }
      }
      function commitFragmentInstanceDeletionEffects(fiber) {
        for (var parent = fiber.return; null !== parent; ) {
          isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
          if (isFragmentInstanceHostBoundary(parent)) break;
          parent = parent.return;
        }
      }
      function isFragmentInstanceHostBoundary(fiber) {
        return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
      }
      function isFragmentInstanceParent(fiber) {
        return fiber && 7 === fiber.tag && null !== fiber.stateNode;
      }
      function commitHostMount(finishedWork) {
        var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
        try {
          a: switch (type) {
            case "button":
            case "input":
            case "select":
            case "textarea":
              props.autoFocus && instance.focus();
              break a;
            case "img":
              props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function commitHostUpdate(finishedWork, newProps, oldProps) {
        try {
          var domElement = finishedWork.stateNode;
          updateProperties(domElement, finishedWork.type, oldProps, newProps);
          domElement[internalPropsKey] = newProps;
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function isHostParent(fiber) {
        return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
      }
      function getHostSibling(fiber) {
        a: for (; ; ) {
          for (; null === fiber.sibling; ) {
            if (null === fiber.return || isHostParent(fiber.return)) return null;
            fiber = fiber.return;
          }
          fiber.sibling.return = fiber.return;
          for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag; ) {
            if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
            if (fiber.flags & 2) continue a;
            if (null === fiber.child || 4 === fiber.tag) continue a;
            else fiber.child.return = fiber, fiber = fiber.child;
          }
          if (!(fiber.flags & 2)) return fiber.stateNode;
        }
      }
      function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
        var tag = node.tag;
        if (5 === tag || 6 === tag)
          tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = true;
        else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node))
          for (insertOrAppendPlacementNodeIntoContainer(
            node,
            before,
            parent,
            parentFragmentInstances
          ), node = node.sibling; null !== node; )
            insertOrAppendPlacementNodeIntoContainer(
              node,
              before,
              parent,
              parentFragmentInstances
            ), node = node.sibling;
      }
      function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
        var tag = node.tag;
        if (5 === tag || 6 === tag)
          tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = true;
        else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node))
          for (insertOrAppendPlacementNode(
            node,
            before,
            parent,
            parentFragmentInstances
          ), node = node.sibling; null !== node; )
            insertOrAppendPlacementNode(
              node,
              before,
              parent,
              parentFragmentInstances
            ), node = node.sibling;
      }
      function commitHostSingletonAcquisition(finishedWork) {
        var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
        try {
          for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length; )
            singleton.removeAttributeNode(attributes[0]);
          setInitialProperties(singleton, type, props);
          singleton[internalInstanceKey] = finishedWork;
          singleton[internalPropsKey] = props;
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      var shouldStartViewTransition = false;
      var appearingViewTransitions = null;
      function trackEnterViewTransitions(placement) {
        if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432))
          shouldStartViewTransition = true;
      }
      var viewTransitionCancelableChildren = null;
      function pushViewTransitionCancelableScope() {
        var prevChildren = viewTransitionCancelableChildren;
        viewTransitionCancelableChildren = null;
        return prevChildren;
      }
      var viewTransitionHostInstanceIdx = 0;
      function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
        viewTransitionHostInstanceIdx = 0;
        return applyViewTransitionToHostInstancesRecursive(
          fiber.child,
          name,
          className,
          collectMeasurements,
          stopAtNestedViewTransitions
        );
      }
      function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
        for (var inViewport = false; null !== child; ) {
          if (5 === child.tag) {
            var instance = child.stateNode;
            if (null !== collectMeasurements) {
              var measurement = measureInstance(instance);
              collectMeasurements.push(measurement);
              measurement.view && (inViewport = true);
            } else
              inViewport || measureInstance(instance).view && (inViewport = true);
            shouldStartViewTransition = true;
            applyViewTransitionName(
              instance,
              0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx,
              className
            );
            viewTransitionHostInstanceIdx++;
          } else if (22 !== child.tag || null === child.memoizedState)
            30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(
              child.child,
              name,
              className,
              collectMeasurements,
              stopAtNestedViewTransitions
            ) && (inViewport = true);
          child = child.sibling;
        }
        return inViewport;
      }
      function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
        for (; null !== child; ) {
          if (5 === child.tag)
            restoreViewTransitionName(child.stateNode, child.memoizedProps);
          else if (22 !== child.tag || null === child.memoizedState)
            30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(
              child.child,
              stopAtNestedViewTransitions
            );
          child = child.sibling;
        }
      }
      function commitAppearingPairViewTransitions(placement) {
        if (0 !== (placement.subtreeFlags & 18874368))
          for (placement = placement.child; null !== placement; ) {
            if (22 !== placement.tag || null === placement.memoizedState) {
              if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
                var props = placement.memoizedProps;
                if (null == props.name || "auto" === props.name)
                  throw Error(formatProdErrorMessage(544));
                var name = props.name;
                props = getViewTransitionClassName(props.default, props.share);
                "none" !== props && (applyViewTransitionToHostInstances(
                  placement,
                  name,
                  props,
                  null,
                  false
                ) || restoreViewTransitionOnHostInstances(placement.child, false));
              }
            }
            placement = placement.sibling;
          }
      }
      function commitEnterViewTransitions(placement, gesture) {
        if (30 === placement.tag) {
          var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(
            props.default,
            state.paired ? props.share : props.enter
          );
          "none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, false) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, false) : commitAppearingPairViewTransitions(placement);
        } else if (0 !== (placement.subtreeFlags & 33554432))
          for (placement = placement.child; null !== placement; )
            commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
        else commitAppearingPairViewTransitions(placement);
      }
      function commitDeletedPairViewTransitions(deletion) {
        if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
          var pairs = appearingViewTransitions;
          if (0 !== (deletion.subtreeFlags & 18874368))
            for (deletion = deletion.child; null !== deletion; ) {
              if (22 !== deletion.tag || null === deletion.memoizedState) {
                if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
                  var props = deletion.memoizedProps, name = props.name;
                  if (null != name && "auto" !== name) {
                    var pair = pairs.get(name);
                    if (void 0 !== pair) {
                      var className = getViewTransitionClassName(
                        props.default,
                        props.share
                      );
                      "none" !== className && (applyViewTransitionToHostInstances(
                        deletion,
                        name,
                        className,
                        null,
                        false
                      ) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, false));
                      pairs.delete(name);
                      if (0 === pairs.size) break;
                    }
                  }
                }
                commitDeletedPairViewTransitions(deletion);
              }
              deletion = deletion.sibling;
            }
        }
      }
      function commitExitViewTransitions(deletion) {
        if (30 === deletion.tag) {
          var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(
            props.default,
            void 0 !== pair ? props.share : props.exit
          );
          "none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, false) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, false));
          null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
        } else if (0 !== (deletion.subtreeFlags & 33554432))
          for (deletion = deletion.child; null !== deletion; )
            commitExitViewTransitions(deletion), deletion = deletion.sibling;
        else
          null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
      }
      function commitNestedViewTransitions(changedParent) {
        for (changedParent = changedParent.child; null !== changedParent; ) {
          if (30 === changedParent.tag) {
            var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
            props = getViewTransitionClassName(props.default, props.update);
            changedParent.flags &= -5;
            "none" !== props && applyViewTransitionToHostInstances(
              changedParent,
              name,
              props,
              changedParent.memoizedState = [],
              false
            );
          } else
            0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
          changedParent = changedParent.sibling;
        }
      }
      function restorePairedViewTransitions(parent) {
        if (0 !== (parent.subtreeFlags & 18874368))
          for (parent = parent.child; null !== parent; ) {
            if (22 !== parent.tag || null === parent.memoizedState) {
              if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
                var instance = parent.stateNode;
                null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, false));
              }
              restorePairedViewTransitions(parent);
            }
            parent = parent.sibling;
          }
      }
      function restoreEnterOrExitViewTransitions(fiber) {
        if (30 === fiber.tag)
          fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, false), restorePairedViewTransitions(fiber);
        else if (0 !== (fiber.subtreeFlags & 33554432))
          for (fiber = fiber.child; null !== fiber; )
            restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
        else restorePairedViewTransitions(fiber);
      }
      function restoreNestedViewTransitions(changedParent) {
        for (changedParent = changedParent.child; null !== changedParent; )
          30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, false) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
      }
      function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
        for (var inViewport = false; null !== child; ) {
          if (5 === child.tag) {
            var instance = child.stateNode;
            if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
              var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
              if (previousMeasurement.view || nextMeasurement.view) inViewport = true;
              var JSCompiler_temp;
              if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4))
                if (nextMeasurement.clip) JSCompiler_temp = true;
                else {
                  JSCompiler_temp = previousMeasurement.rect;
                  var newRect = nextMeasurement.rect;
                  JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
                }
              JSCompiler_temp && (parentViewTransition.flags |= 4);
              nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
              nextMeasurement && (parentViewTransition.flags |= 32);
            } else parentViewTransition.flags |= 32;
            0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(
              instance,
              0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx,
              className
            );
            inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(
              instance,
              0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx,
              child.memoizedProps
            ));
            viewTransitionHostInstanceIdx++;
          } else if (22 !== child.tag || null === child.memoizedState)
            30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(
              parentViewTransition,
              child.child,
              newName,
              oldName,
              className,
              previousMeasurements,
              stopAtNestedViewTransitions
            ) && (inViewport = true);
          child = child.sibling;
        }
        return inViewport;
      }
      function measureNestedViewTransitions(changedParent, gesture) {
        for (changedParent = changedParent.child; null !== changedParent; ) {
          if (30 === changedParent.tag) {
            var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
            if (gesture) {
              state = state.clones;
              var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
            } else
              previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
            state = changedParent;
            var child = changedParent.child;
            viewTransitionHostInstanceIdx = 0;
            name = measureViewTransitionHostInstancesRecursive(
              state,
              child,
              name,
              name,
              className,
              previousMeasurements,
              false
            );
            0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
          } else
            0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
          changedParent = changedParent.sibling;
        }
      }
      var offscreenSubtreeIsHidden = false;
      var offscreenSubtreeWasHidden = false;
      var offscreenDirectParentIsHidden = false;
      var needsFormReset = false;
      var PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set;
      var nextEffect = null;
      var viewTransitionContextChanged = false;
      var inUpdateViewTransition = false;
      var rootViewTransitionAffected = false;
      var rootViewTransitionNameCanceled = false;
      function commitBeforeMutationEffects(root2, firstChild, committedLanes) {
        root2 = root2.containerInfo;
        eventsEnabled = _enabled;
        root2 = getActiveElementDeep(root2);
        if (hasSelectionCapabilities(root2)) {
          if ("selectionStart" in root2)
            var JSCompiler_temp = {
              start: root2.selectionStart,
              end: root2.selectionEnd
            };
          else
            a: {
              JSCompiler_temp = (JSCompiler_temp = root2.ownerDocument) && JSCompiler_temp.defaultView || window;
              var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
              if (selection && 0 !== selection.rangeCount) {
                JSCompiler_temp = selection.anchorNode;
                var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
                selection = selection.focusOffset;
                try {
                  JSCompiler_temp.nodeType, focusNode.nodeType;
                } catch (e$21) {
                  JSCompiler_temp = null;
                  break a;
                }
                var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root2, parentNode = null;
                b: for (; ; ) {
                  for (var next; ; ) {
                    node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
                    node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
                    3 === node.nodeType && (length += node.nodeValue.length);
                    if (null === (next = node.firstChild)) break;
                    parentNode = node;
                    node = next;
                  }
                  for (; ; ) {
                    if (node === root2) break b;
                    parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
                    parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
                    if (null !== (next = node.nextSibling)) break;
                    node = parentNode;
                    parentNode = node.parentNode;
                  }
                  node = next;
                }
                JSCompiler_temp = -1 === start || -1 === end ? null : { start, end };
              } else JSCompiler_temp = null;
            }
          JSCompiler_temp = JSCompiler_temp || { start: 0, end: 0 };
        } else JSCompiler_temp = null;
        selectionInformation = { focusedElem: root2, selectionRange: JSCompiler_temp };
        _enabled = false;
        committedLanes = (committedLanes & 335544064) === committedLanes;
        nextEffect = firstChild;
        for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect; ) {
          root2 = nextEffect;
          if (committedLanes && (JSCompiler_temp = root2.deletions, null !== JSCompiler_temp))
            for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++)
              committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
          if (null === root2.alternate && 0 !== (root2.flags & 2))
            committedLanes && trackEnterViewTransitions(root2), commitBeforeMutationEffects_complete(committedLanes);
          else {
            if (22 === root2.tag) {
              if (JSCompiler_temp = root2.alternate, null !== root2.memoizedState) {
                null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
                commitBeforeMutationEffects_complete(committedLanes);
                continue;
              } else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
                committedLanes && trackEnterViewTransitions(root2);
                commitBeforeMutationEffects_complete(committedLanes);
                continue;
              }
            }
            JSCompiler_temp = root2.child;
            0 !== (root2.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root2, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root2), commitBeforeMutationEffects_complete(committedLanes));
          }
        }
        appearingViewTransitions = null;
      }
      function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
        for (; null !== nextEffect; ) {
          var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
          switch (fiber.tag) {
            case 0:
            case 11:
            case 15:
              break;
            case 1:
              if (0 !== (flags & 1024) && null !== current) {
                isViewTransitionEligible = void 0;
                flags = current.memoizedProps;
                current = current.memoizedState;
                var instance = fiber.stateNode;
                try {
                  var resolvedPrevProps = resolveClassComponentProps(
                    fiber.type,
                    flags
                  );
                  isViewTransitionEligible = instance.getSnapshotBeforeUpdate(
                    resolvedPrevProps,
                    current
                  );
                  instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
                } catch (error) {
                  captureCommitPhaseError(fiber, fiber.return, error);
                }
              }
              break;
            case 3:
              if (0 !== (flags & 1024)) {
                if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible)
                  clearContainerSparingly(current);
                else if (1 === isViewTransitionEligible)
                  switch (current.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      clearContainerSparingly(current);
                      break;
                    default:
                      current.textContent = "";
                  }
              }
              break;
            case 5:
            case 26:
            case 27:
            case 6:
            case 4:
            case 17:
              break;
            case 30:
              isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(
                current.memoizedProps,
                current.stateNode
              ), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(
                current,
                isViewTransitionEligible,
                flags,
                current.memoizedState = [],
                true
              ));
              break;
            default:
              if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
          }
          current = fiber.sibling;
          if (null !== current) {
            current.return = fiber.return;
            nextEffect = current;
            break;
          }
          nextEffect = fiber.return;
        }
      }
      function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
        var flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 4 && commitHookEffectListMount(5, finishedWork);
            break;
          case 1:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            if (flags & 4)
              if (finishedRoot = finishedWork.stateNode, null === current)
                try {
                  finishedRoot.componentDidMount();
                } catch (error) {
                  captureCommitPhaseError(finishedWork, finishedWork.return, error);
                }
              else {
                var prevProps = resolveClassComponentProps(
                  finishedWork.type,
                  current.memoizedProps
                );
                current = current.memoizedState;
                try {
                  finishedRoot.componentDidUpdate(
                    prevProps,
                    current,
                    finishedRoot.__reactInternalSnapshotBeforeUpdate
                  );
                } catch (error$146) {
                  captureCommitPhaseError(
                    finishedWork,
                    finishedWork.return,
                    error$146
                  );
                }
              }
            flags & 64 && commitClassCallbacks(finishedWork);
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 3:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
              current = null;
              if (null !== finishedWork.child)
                switch (finishedWork.child.tag) {
                  case 27:
                  case 5:
                    current = finishedWork.child.stateNode;
                    break;
                  case 1:
                    current = finishedWork.child.stateNode;
                }
              try {
                commitCallbacks(finishedRoot, current);
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
            break;
          case 27:
            null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
          case 26:
          case 5:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            null === current && flags & 4 && commitHostMount(finishedWork);
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 12:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            break;
          case 31:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 13:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
            flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(
              null,
              finishedWork
            ), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
            break;
          case 22:
            flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
            if (!flags) {
              var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
              current = offscreenSubtreeIsHidden;
              prevProps = offscreenSubtreeWasHidden;
              offscreenSubtreeIsHidden = flags;
              (offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                flags
              )) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
              offscreenSubtreeIsHidden = current;
              offscreenSubtreeWasHidden = prevProps;
            }
            break;
          case 30:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 7:
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          default:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        }
      }
      function hideOrUnhideAllChildren(parentFiber, isHidden) {
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
      }
      function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
        switch (fiber.tag) {
          case 5:
          case 26:
            try {
              var instance = fiber.stateNode;
              if (isHidden) {
                var style2 = instance.style;
                "function" === typeof style2.setProperty ? style2.setProperty("display", "none", "important") : style2.display = "none";
              } else {
                var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
                instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
              }
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            hideOrUnhideNearestPortals(fiber, isHidden);
            break;
          case 6:
            try {
              fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = true;
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            break;
          case 18:
            try {
              var instance$jscomp$1 = fiber.stateNode;
              isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, true) : hideOrUnhideDehydratedBoundary(fiber.stateNode, false);
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            break;
          case 22:
          case 23:
            null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
            break;
          default:
            hideOrUnhideAllChildren(fiber, isHidden);
        }
      }
      function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
        if (parentFiber.subtreeFlags & 67108864)
          for (parentFiber = parentFiber.child; null !== parentFiber; ) {
            a: {
              var fiber = parentFiber, isHidden = isHidden$jscomp$0;
              switch (fiber.tag) {
                case 4:
                  hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
                  break a;
                case 22:
                  null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
                  break a;
                default:
                  hideOrUnhideNearestPortals(fiber, isHidden);
              }
            }
            parentFiber = parentFiber.sibling;
          }
      }
      function detachFiberAfterEffects(fiber) {
        var alternate = fiber.alternate;
        null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
        fiber.child = null;
        fiber.deletions = null;
        fiber.sibling = null;
        5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
        fiber.stateNode = null;
        fiber.return = null;
        fiber.dependencies = null;
        fiber.memoizedProps = null;
        fiber.memoizedState = null;
        fiber.pendingProps = null;
        fiber.stateNode = null;
        fiber.updateQueue = null;
      }
      var hostParent = null;
      var hostParentIsContainer = false;
      function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
        for (parent = parent.child; null !== parent; )
          commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
      }
      function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
        if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount)
          try {
            injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
          } catch (err) {
          }
        switch (deletedFiber.tag) {
          case 26:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
            break;
          case 27:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
            commitFragmentInstanceDeletionEffects(deletedFiber);
            var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
            isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = false);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            releaseSingletonInstance(
              deletedFiber.stateNode,
              deletedFiber.type,
              deletedFiber.memoizedProps
            );
            hostParent = prevHostParent;
            hostParentIsContainer = prevHostParentIsContainer;
            break;
          case 5:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
          case 6:
            6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
            prevHostParent = hostParent;
            prevHostParentIsContainer = hostParentIsContainer;
            hostParent = null;
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            hostParent = prevHostParent;
            hostParentIsContainer = prevHostParentIsContainer;
            if (null !== hostParent)
              if (hostParentIsContainer)
                try {
                  (9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = true;
                } catch (error) {
                  captureCommitPhaseError(
                    deletedFiber,
                    nearestMountedAncestor,
                    error
                  );
                }
              else
                try {
                  hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = true;
                } catch (error) {
                  captureCommitPhaseError(
                    deletedFiber,
                    nearestMountedAncestor,
                    error
                  );
                }
            break;
          case 18:
            null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(
              9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot,
              deletedFiber.stateNode
            ), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
            break;
          case 4:
            prevHostParent = hostParent;
            prevHostParentIsContainer = hostParentIsContainer;
            hostParent = deletedFiber.stateNode.containerInfo;
            hostParentIsContainer = true;
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            hostParent = prevHostParent;
            hostParentIsContainer = prevHostParentIsContainer;
            break;
          case 0:
          case 11:
          case 14:
          case 15:
            commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
            offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 1:
            offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(
              deletedFiber,
              nearestMountedAncestor,
              prevHostParent
            ));
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 21:
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 22:
            offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            offscreenSubtreeWasHidden = prevHostParent;
            break;
          case 30:
            safelyDetachRef(deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 7:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          default:
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
        }
      }
      function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
        if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
          finishedRoot = finishedRoot.dehydrated;
          try {
            retryIfBlockedOn(finishedRoot);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        }
      }
      function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
        if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot))))
          try {
            retryIfBlockedOn(finishedRoot);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
      }
      function getRetryCache(finishedWork) {
        switch (finishedWork.tag) {
          case 31:
          case 13:
          case 19:
            var retryCache = finishedWork.stateNode;
            null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
            return retryCache;
          case 22:
            return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
          default:
            throw Error(formatProdErrorMessage(435, finishedWork.tag));
        }
      }
      function attachSuspenseRetryListeners(finishedWork, wakeables) {
        var retryCache = getRetryCache(finishedWork);
        wakeables.forEach(function(wakeable) {
          if (!retryCache.has(wakeable)) {
            retryCache.add(wakeable);
            var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
            wakeable.then(retry, retry);
          }
        });
      }
      function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
        var deletions = parentFiber.deletions;
        if (null !== deletions)
          for (var i = 0; i < deletions.length; i++) {
            var childToDelete = deletions[i], root2 = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
            a: for (; null !== parent; ) {
              switch (parent.tag) {
                case 27:
                  if (isSingletonScope(parent.type)) {
                    hostParent = parent.stateNode;
                    hostParentIsContainer = false;
                    break a;
                  }
                  break;
                case 5:
                  hostParent = parent.stateNode;
                  hostParentIsContainer = false;
                  break a;
                case 3:
                case 4:
                  hostParent = parent.stateNode.containerInfo;
                  hostParentIsContainer = true;
                  break a;
              }
              parent = parent.return;
            }
            if (null === hostParent) throw Error(formatProdErrorMessage(160));
            commitDeletionEffectsOnFiber(root2, returnFiber, childToDelete);
            hostParent = null;
            hostParentIsContainer = false;
            root2 = childToDelete.alternate;
            null !== root2 && (root2.return = null);
            childToDelete.return = null;
          }
        if (parentFiber.subtreeFlags & 13886)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
      }
      var currentHoistableRoot = null;
      function commitMutationEffectsOnFiber(finishedWork, root2, lanes) {
        var current = finishedWork.alternate, flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current))
              for (var ii = 0; ii < current.length; ii++) {
                var _eventPayloads$ii2 = current[ii];
                _eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
              }
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
            break;
          case 1:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root2 = finishedWork.callbacks, null !== root2 && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root2 : lanes.concat(root2))));
            break;
          case 26:
            ii = currentHoistableRoot;
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            if (flags & 4)
              if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current)
                if (null === lanes)
                  if (null === finishedWork.stateNode)
                    if (offscreenSubtreeIsHidden)
                      finishedWork.stateNode = createHoistableInstance(
                        finishedWork.type,
                        finishedWork.memoizedProps,
                        root2.containerInfo,
                        finishedWork
                      );
                    else {
                      a: {
                        root2 = finishedWork.type;
                        lanes = finishedWork.memoizedProps;
                        flags = ii.ownerDocument || ii;
                        b: switch (root2) {
                          case "title":
                            current = flags.getElementsByTagName("title")[0];
                            if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop"))
                              current = flags.createElement(root2), flags.head.insertBefore(
                                current,
                                flags.querySelector("head > title")
                              );
                            setInitialProperties(current, root2, lanes);
                            current[internalInstanceKey] = finishedWork;
                            markNodeAsHoistable(current);
                            root2 = current;
                            break a;
                          case "link":
                            if (ii = getHydratableHoistableCache(
                              "link",
                              "href",
                              flags
                            ).get(root2 + (lanes.href || ""))) {
                              for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++)
                                if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
                                  ii.splice(_eventPayloads$ii2, 1);
                                  break b;
                                }
                            }
                            current = flags.createElement(root2);
                            setInitialProperties(current, root2, lanes);
                            flags.head.appendChild(current);
                            break;
                          case "meta":
                            if (ii = getHydratableHoistableCache(
                              "meta",
                              "content",
                              flags
                            ).get(root2 + (lanes.content || ""))) {
                              for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++)
                                if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
                                  ii.splice(_eventPayloads$ii2, 1);
                                  break b;
                                }
                            }
                            current = flags.createElement(root2);
                            setInitialProperties(current, root2, lanes);
                            flags.head.appendChild(current);
                            break;
                          default:
                            throw Error(formatProdErrorMessage(468, root2));
                        }
                        current[internalInstanceKey] = finishedWork;
                        markNodeAsHoistable(current);
                        root2 = current;
                      }
                      finishedWork.stateNode = root2;
                    }
                  else
                    offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
                else
                  finishedWork.stateNode = acquireResource(
                    ii,
                    lanes,
                    finishedWork.memoizedProps
                  );
              else
                flags !== lanes ? (null === flags ? (root2 = current.stateNode, null === root2 || offscreenSubtreeWasHidden || root2.parentNode.removeChild(root2)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(
                  finishedWork,
                  finishedWork.memoizedProps,
                  current.memoizedProps
                );
            break;
          case 27:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            null !== current && flags & 4 && commitHostUpdate(
              finishedWork,
              finishedWork.memoizedProps,
              current.memoizedProps
            );
            break;
          case 5:
            ii = offscreenDirectParentIsHidden;
            offscreenDirectParentIsHidden = false;
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            offscreenDirectParentIsHidden = ii;
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            if (finishedWork.flags & 32) {
              root2 = finishedWork.stateNode;
              try {
                setTextContent(root2, ""), viewTransitionMutationContext = true;
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
            flags & 4 && null != finishedWork.stateNode && (root2 = finishedWork.memoizedProps, commitHostUpdate(
              finishedWork,
              root2,
              null !== current ? current.memoizedProps : root2
            ));
            flags & 1024 && (needsFormReset = true);
            break;
          case 6:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            if (flags & 4) {
              if (null === finishedWork.stateNode)
                throw Error(formatProdErrorMessage(162));
              root2 = finishedWork.memoizedProps;
              lanes = finishedWork.stateNode;
              try {
                lanes.nodeValue = root2, viewTransitionMutationContext = true;
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
            break;
          case 3:
            viewTransitionMutationContext = false;
            tagCaches = null;
            ii = currentHoistableRoot;
            currentHoistableRoot = getHoistableRoot(root2.containerInfo);
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            currentHoistableRoot = ii;
            commitReconciliationEffects(finishedWork);
            if (flags & 4 && null !== current && current.memoizedState.isDehydrated)
              try {
                retryIfBlockedOn(root2.containerInfo);
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            needsFormReset && (needsFormReset = false, recursivelyResetForms(finishedWork));
            viewTransitionMutationContext = false;
            break;
          case 4:
            flags = offscreenDirectParentIsHidden;
            offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
            current = pushMutationContext();
            ii = currentHoistableRoot;
            currentHoistableRoot = getHoistableRoot(
              finishedWork.stateNode.containerInfo
            );
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            currentHoistableRoot = ii;
            viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = true);
            viewTransitionMutationContext = current;
            offscreenDirectParentIsHidden = flags;
            break;
          case 12:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            break;
          case 31:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
            break;
          case 13:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
            break;
          case 22:
            ii = null !== finishedWork.memoizedState;
            _eventPayloads$ii2 = null !== current && null !== current.memoizedState;
            var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
            offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
            offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
            offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
            offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
            offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
            commitReconciliationEffects(finishedWork);
            flags & 8192 && (root2 = finishedWork.stateNode, root2._visibility = ii ? root2._visibility & -2 : root2._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root2 = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root2, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (lanes = root2.retryQueue, null !== lanes && (root2.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
            break;
          case 19:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
            break;
          case 30:
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            flags = pushMutationContext();
            ii = inUpdateViewTransition;
            _eventPayloads$ii2 = (lanes & 335544064) === lanes;
            prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
            inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(
              prevOffscreenSubtreeIsHidden.default,
              prevOffscreenSubtreeIsHidden.update
            );
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            _eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
            inUpdateViewTransition = ii;
            viewTransitionMutationContext = flags;
            break;
          case 21:
            break;
          case 7:
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
          default:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes), commitReconciliationEffects(finishedWork);
        }
      }
      function commitReconciliationEffects(finishedWork) {
        var flags = finishedWork.flags;
        if (flags & 2) {
          try {
            for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber; ) {
              if (isHostParent(parentFiber)) {
                hostParentFiber = parentFiber;
                break;
              }
              parentFiber = parentFiber.return;
            }
            parentFiber = null;
            for (var parent = finishedWork.return; null !== parent; ) {
              if (isFragmentInstanceParent(parent)) {
                var fragmentInstance = parent.stateNode;
                null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
              }
              if (isFragmentInstanceHostBoundary(parent)) break;
              parent = parent.return;
            }
            var JSCompiler_inline_result = parentFiber;
            if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
            switch (hostParentFiber.tag) {
              case 27:
                var parent$jscomp$0 = hostParentFiber.stateNode, before = getHostSibling(finishedWork);
                insertOrAppendPlacementNode(
                  finishedWork,
                  before,
                  parent$jscomp$0,
                  JSCompiler_inline_result
                );
                break;
              case 5:
                var parent$149 = hostParentFiber.stateNode;
                hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
                var before$150 = getHostSibling(finishedWork);
                insertOrAppendPlacementNode(
                  finishedWork,
                  before$150,
                  parent$149,
                  JSCompiler_inline_result
                );
                break;
              case 3:
              case 4:
                var parent$151 = hostParentFiber.stateNode.containerInfo, before$152 = getHostSibling(finishedWork);
                insertOrAppendPlacementNodeIntoContainer(
                  finishedWork,
                  before$152,
                  parent$151,
                  JSCompiler_inline_result
                );
                break;
              default:
                throw Error(formatProdErrorMessage(161));
            }
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
          finishedWork.flags &= -3;
        }
        flags & 4096 && (finishedWork.flags &= -4097);
      }
      function recursivelyResetForms(parentFiber) {
        if (parentFiber.subtreeFlags & 1024)
          for (parentFiber = parentFiber.child; null !== parentFiber; ) {
            var fiber = parentFiber;
            recursivelyResetForms(fiber);
            5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = true, fiber.reset(), _enabled = false);
            parentFiber = parentFiber.sibling;
          }
      }
      function recursivelyTraverseAfterMutationEffects(root2, parentFiber) {
        if (parentFiber.subtreeFlags & 9270)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitAfterMutationEffectsOnFiber(parentFiber, root2), parentFiber = parentFiber.sibling;
        else measureNestedViewTransitions(parentFiber, false);
      }
      function commitAfterMutationEffectsOnFiber(finishedWork, root2) {
        var current = finishedWork.alternate;
        if (null === current) commitEnterViewTransitions(finishedWork, false);
        else
          switch (finishedWork.tag) {
            case 3:
              rootViewTransitionNameCanceled = viewTransitionContextChanged = false;
              pushViewTransitionCancelableScope();
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
                finishedWork = viewTransitionCancelableChildren;
                if (null !== finishedWork)
                  for (var i = 0; i < finishedWork.length; i += 3) {
                    current = finishedWork[i];
                    var oldName = finishedWork[i + 1];
                    restoreViewTransitionName(current, finishedWork[i + 2]);
                    current = current.ownerDocument.documentElement;
                    null !== current && current.animate(
                      { opacity: [0, 0], pointerEvents: ["none", "none"] },
                      {
                        duration: 0,
                        fill: "forwards",
                        pseudoElement: "::view-transition-group(" + oldName + ")"
                      }
                    );
                  }
                finishedWork = root2.containerInfo;
                finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
                null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(root)"
                  }
                ), finishedWork.animate(
                  { width: [0, 0], height: [0, 0] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition"
                  }
                ));
                rootViewTransitionNameCanceled = true;
              }
              viewTransitionCancelableChildren = null;
              break;
            case 5:
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              break;
            case 4:
              i = viewTransitionContextChanged;
              viewTransitionContextChanged = false;
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              viewTransitionContextChanged && (rootViewTransitionAffected = true);
              viewTransitionContextChanged = i;
              break;
            case 22:
              null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, false) : recursivelyTraverseAfterMutationEffects(root2, finishedWork));
              break;
            case 30:
              i = viewTransitionContextChanged;
              oldName = pushViewTransitionCancelableScope();
              viewTransitionContextChanged = false;
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              viewTransitionContextChanged && (finishedWork.flags |= 4);
              var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
              root2 = getViewTransitionName(props, state);
              state = getViewTransitionName(current.memoizedProps, state);
              var className = getViewTransitionClassName(props.default, props.update);
              "none" === className ? root2 = false : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root2 = measureViewTransitionHostInstancesRecursive(
                finishedWork,
                current,
                root2,
                state,
                className,
                props,
                true
              ), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
              0 !== (finishedWork.flags & 4) && root2 ? (scheduleViewTransitionEvent(
                finishedWork,
                finishedWork.memoizedProps.onUpdate
              ), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
              viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? true : i;
              break;
            default:
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
          }
      }
      function recursivelyTraverseLayoutEffects(root2, parentFiber) {
        if (parentFiber.subtreeFlags & 8772)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitLayoutEffectOnFiber(root2, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
      }
      function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
          switch (finishedWork.tag) {
            case 0:
            case 11:
            case 14:
            case 15:
              commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 1:
              safelyDetachRef(finishedWork, finishedWork.return);
              var instance = finishedWork.stateNode;
              "function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(
                finishedWork,
                finishedWork.return,
                instance
              );
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 27:
              0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(
                finishedWork.stateNode,
                finishedWork.type,
                finishedWork.memoizedProps
              );
            case 5:
              safelyDetachRef(finishedWork, finishedWork.return);
              5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 6:
              commitFragmentInstanceDeletionEffects(finishedWork);
              break;
            case 26:
              safelyDetachRef(finishedWork, finishedWork.return);
              instance = finishedWork.stateNode;
              null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 22:
              null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 30:
              safelyDetachRef(finishedWork, finishedWork.return);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 7:
              safelyDetachRef(finishedWork, finishedWork.return);
            default:
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
        layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
          switch (finishedWork.tag) {
            case 0:
            case 11:
            case 15:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              commitHookEffectListMount(4, finishedWork);
              break;
            case 1:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              current = finishedWork;
              finishedRoot = current.stateNode;
              if ("function" === typeof finishedRoot.componentDidMount)
                try {
                  finishedRoot.componentDidMount();
                } catch (error) {
                  captureCommitPhaseError(current, current.return, error);
                }
              current = finishedWork;
              finishedRoot = current.updateQueue;
              if (null !== finishedRoot) {
                var instance = current.stateNode;
                try {
                  var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
                  if (null !== hiddenCallbacks)
                    for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++)
                      callCallback(hiddenCallbacks[finishedRoot], instance);
                } catch (error) {
                  captureCommitPhaseError(current, current.return, error);
                }
              }
              includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 27:
              0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
            case 5:
              5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 6:
              commitFragmentInstanceInsertionEffects(finishedWork);
              break;
            case 26:
              instance = finishedWork.stateNode;
              null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(
                getHoistableRoot(instance.ownerDocument),
                finishedWork.type,
                instance
              );
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 12:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 31:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
              break;
            case 13:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
              break;
            case 22:
              null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 30:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 7:
              safelyAttachRef(finishedWork, finishedWork.return);
            default:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function commitOffscreenPassiveMountEffects(current, finishedWork) {
        var previousCache = null;
        null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
        current = null;
        null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
        current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
      }
      function commitCachePassiveMountEffect(current, finishedWork) {
        current = null;
        null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
        finishedWork = finishedWork.memoizedState.cache;
        finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
      }
      function recursivelyTraversePassiveMountEffects(root2, parentFiber, committedLanes, committedTransitions) {
        var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
        if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256))
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitPassiveMountOnFiber(
              root2,
              parentFiber,
              committedLanes,
              committedTransitions
            ), parentFiber = parentFiber.sibling;
        else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
      }
      function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
        var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
        isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
        var flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            flags & 2048 && commitHookEffectListMount(9, finishedWork);
            break;
          case 1:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          case 3:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
            flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
            break;
          case 12:
            if (flags & 2048) {
              recursivelyTraversePassiveMountEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions
              );
              flags = finishedWork.stateNode;
              try {
                var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
                "function" === typeof onPostCommit && onPostCommit(
                  id,
                  null === finishedWork.alternate ? "mount" : "update",
                  flags.passiveEffectDuration,
                  -0
                );
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            } else
              recursivelyTraversePassiveMountEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions
              );
            break;
          case 31:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          case 13:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          case 23:
            break;
          case 22:
            _finishedWork$memoize2 = finishedWork.stateNode;
            id = finishedWork.alternate;
            null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            ) : recursivelyTraverseAtomicPassiveEffects(
              finishedRoot,
              finishedWork
            )) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            ) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              0 !== (finishedWork.subtreeFlags & 10256) || false
            )));
            flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
            break;
          case 24:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
            break;
          case 30:
            isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, true), restoreViewTransitionOnHostInstances(finishedWork.child, true)));
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          default:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
        }
      }
      function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
        includeWorkInProgressEffects = includeWorkInProgressEffects && (0 !== (parentFiber.subtreeFlags & 10256) || false);
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
          switch (finishedWork.tag) {
            case 0:
            case 11:
            case 15:
              recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              );
              commitHookEffectListMount(8, finishedWork);
              break;
            case 23:
              break;
            case 22:
              var instance = finishedWork.stateNode;
              null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              ) : recursivelyTraverseAtomicPassiveEffects(
                finishedRoot,
                finishedWork
              ) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              ));
              includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(
                finishedWork.alternate,
                finishedWork
              );
              break;
            case 24:
              recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              );
              includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
              break;
            default:
              recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              );
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
        if (parentFiber.subtreeFlags & 10256)
          for (parentFiber = parentFiber.child; null !== parentFiber; ) {
            var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
            switch (finishedWork.tag) {
              case 22:
                recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
                flags & 2048 && commitOffscreenPassiveMountEffects(
                  finishedWork.alternate,
                  finishedWork
                );
                break;
              case 24:
                recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
                flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
                break;
              default:
                recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
            }
            parentFiber = parentFiber.sibling;
          }
      }
      var suspenseyCommitFlag = 8192;
      function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
        if (parentFiber.subtreeFlags & suspenseyCommitFlag)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            accumulateSuspenseyCommitOnFiber(
              parentFiber,
              committedLanes,
              suspendedState
            ), parentFiber = parentFiber.sibling;
      }
      function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
        switch (fiber.tag) {
          case 26:
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(
              suspendedState,
              currentHoistableRoot,
              fiber.memoizedState,
              fiber.memoizedProps
            ) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
            break;
          case 5:
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
            break;
          case 3:
          case 4:
            var previousHoistableRoot = currentHoistableRoot;
            currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            currentHoistableRoot = previousHoistableRoot;
            break;
          case 22:
            null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ));
            break;
          case 30:
            if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
              var state = fiber.stateNode;
              state.paired = null;
              null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
              appearingViewTransitions.set(previousHoistableRoot, state);
            }
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            break;
          default:
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
        }
      }
      function detachAlternateSiblings(parentFiber) {
        var previousFiber = parentFiber.alternate;
        if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
          previousFiber.child = null;
          do
            previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
          while (null !== parentFiber);
        }
      }
      function recursivelyTraversePassiveUnmountEffects(parentFiber) {
        var deletions = parentFiber.deletions;
        if (0 !== (parentFiber.flags & 16)) {
          if (null !== deletions)
            for (var i = 0; i < deletions.length; i++) {
              var childToDelete = deletions[i];
              nextEffect = childToDelete;
              commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
                childToDelete,
                parentFiber
              );
            }
          detachAlternateSiblings(parentFiber);
        }
        if (parentFiber.subtreeFlags & 10256)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
      }
      function commitPassiveUnmountOnFiber(finishedWork) {
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
            finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
            break;
          case 3:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
            break;
          case 12:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
            break;
          case 22:
            var instance = finishedWork.stateNode;
            null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
            break;
          default:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
        }
      }
      function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
        var deletions = parentFiber.deletions;
        if (0 !== (parentFiber.flags & 16)) {
          if (null !== deletions)
            for (var i = 0; i < deletions.length; i++) {
              var childToDelete = deletions[i];
              nextEffect = childToDelete;
              commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
                childToDelete,
                parentFiber
              );
            }
          detachAlternateSiblings(parentFiber);
        }
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          deletions = parentFiber;
          switch (deletions.tag) {
            case 0:
            case 11:
            case 15:
              commitHookEffectListUnmount(8, deletions, deletions.return);
              recursivelyTraverseDisconnectPassiveEffects(deletions);
              break;
            case 22:
              i = deletions.stateNode;
              i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
              break;
            default:
              recursivelyTraverseDisconnectPassiveEffects(deletions);
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
        for (; null !== nextEffect; ) {
          var fiber = nextEffect;
          switch (fiber.tag) {
            case 0:
            case 11:
            case 15:
              commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
              break;
            case 23:
            case 22:
              if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
                var cache = fiber.memoizedState.cachePool.pool;
                null != cache && cache.refCount++;
              }
              break;
            case 24:
              releaseCache(fiber.memoizedState.cache);
          }
          cache = fiber.child;
          if (null !== cache) cache.return = fiber, nextEffect = cache;
          else
            a: for (fiber = deletedSubtreeRoot; null !== nextEffect; ) {
              cache = nextEffect;
              var sibling = cache.sibling, returnFiber = cache.return;
              detachFiberAfterEffects(cache);
              if (cache === fiber) {
                nextEffect = null;
                break a;
              }
              if (null !== sibling) {
                sibling.return = returnFiber;
                nextEffect = sibling;
                break a;
              }
              nextEffect = returnFiber;
            }
        }
      }
      var DefaultAsyncDispatcher = {
        getCacheForType: function(resourceType) {
          var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
          void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
          return cacheForType;
        },
        cacheSignal: function() {
          return readContext(CacheContext).controller.signal;
        }
      };
      var PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map;
      var executionContext = 0;
      var workInProgressRoot = null;
      var workInProgress = null;
      var workInProgressRootRenderLanes = 0;
      var workInProgressSuspendedReason = 0;
      var workInProgressThrownValue = null;
      var workInProgressRootDidSkipSuspendedSiblings = false;
      var workInProgressRootIsPrerendering = false;
      var workInProgressRootDidAttachPingListener = false;
      var entangledRenderLanes = 0;
      var workInProgressRootExitStatus = 0;
      var workInProgressRootSkippedLanes = 0;
      var workInProgressRootInterleavedUpdatedLanes = 0;
      var workInProgressRootPingedLanes = 0;
      var workInProgressDeferredLane = 0;
      var workInProgressSuspendedRetryLanes = 0;
      var workInProgressRootConcurrentErrors = null;
      var workInProgressRootRecoverableErrors = null;
      var workInProgressRootDidIncludeRecursiveRenderUpdate = false;
      var globalMostRecentFallbackTime = 0;
      var globalMostRecentTransitionTime = 0;
      var workInProgressRootRenderTargetTime = Infinity;
      var workInProgressTransitions = null;
      var legacyErrorBoundariesThatAlreadyFailed = null;
      var pendingEffectsStatus = 0;
      var pendingEffectsRoot = null;
      var pendingFinishedWork = null;
      var pendingEffectsLanes = 0;
      var pendingEffectsRemainingLanes = 0;
      var pendingPassiveTransitions = null;
      var pendingRecoverableErrors = null;
      var pendingViewTransition = null;
      var pendingViewTransitionEvents = null;
      var pendingTransitionTypes = null;
      var nestedUpdateCount = 0;
      var rootWithNestedUpdates = null;
      function requestUpdateLane() {
        return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
      }
      function requestDeferredLane() {
        if (0 === workInProgressDeferredLane)
          if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
            var lane = nextTransitionDeferredLane;
            nextTransitionDeferredLane <<= 1;
            0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
            workInProgressDeferredLane = lane;
          } else workInProgressDeferredLane = 536870912;
        lane = suspenseHandlerStackCursor.current;
        null !== lane && (lane.flags |= 32);
        return workInProgressDeferredLane;
      }
      function scheduleViewTransitionEvent(fiber, callback) {
        if (null != callback) {
          var state = fiber.stateNode, instance = state.ref;
          null === instance && (instance = state.ref = createViewTransitionInstance(
            getViewTransitionName(fiber.memoizedProps, state)
          ));
          null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
          pendingViewTransitionEvents.push(callback.bind(null, instance));
        }
      }
      function scheduleUpdateOnFiber(root2, fiber, lane) {
        if (root2 === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
          prepareFreshStack(root2, 0), markRootSuspended(
            root2,
            workInProgressRootRenderLanes,
            workInProgressDeferredLane,
            false
          );
        markRootUpdated$1(root2, lane);
        if (0 === (executionContext & 2) || root2 !== workInProgressRoot)
          root2 === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(
            root2,
            workInProgressRootRenderLanes,
            workInProgressDeferredLane,
            false
          )), ensureRootIsScheduled(root2);
      }
      function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
        if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
        var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, true), renderWasConcurrent = shouldTimeSlice;
        do {
          if (0 === exitStatus) {
            workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, false);
            break;
          } else {
            forceSync = root$jscomp$0.current.alternate;
            if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
              exitStatus = renderRootSync(root$jscomp$0, lanes, false);
              renderWasConcurrent = false;
              continue;
            }
            if (2 === exitStatus) {
              renderWasConcurrent = lanes;
              if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
                var JSCompiler_inline_result = 0;
              else
                JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
              if (0 !== JSCompiler_inline_result) {
                lanes = JSCompiler_inline_result;
                a: {
                  var root2 = root$jscomp$0;
                  exitStatus = workInProgressRootConcurrentErrors;
                  var wasRootDehydrated = root2.current.memoizedState.isDehydrated;
                  wasRootDehydrated && (prepareFreshStack(root2, JSCompiler_inline_result).flags |= 256);
                  JSCompiler_inline_result = renderRootSync(
                    root2,
                    JSCompiler_inline_result,
                    false
                  );
                  if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
                    if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
                      root2.errorRecoveryDisabledLanes |= renderWasConcurrent;
                      workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
                      exitStatus = 4;
                      break a;
                    }
                    renderWasConcurrent = workInProgressRootRecoverableErrors;
                    workInProgressRootRecoverableErrors = exitStatus;
                    null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(
                      workInProgressRootRecoverableErrors,
                      renderWasConcurrent
                    ));
                  }
                  exitStatus = JSCompiler_inline_result;
                }
                renderWasConcurrent = false;
                if (2 !== exitStatus) continue;
              }
            }
            if (1 === exitStatus) {
              prepareFreshStack(root$jscomp$0, 0);
              markRootSuspended(root$jscomp$0, lanes, 0, true);
              break;
            }
            a: {
              shouldTimeSlice = root$jscomp$0;
              renderWasConcurrent = exitStatus;
              switch (renderWasConcurrent) {
                case 0:
                case 1:
                  throw Error(formatProdErrorMessage(345));
                case 4:
                  if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes)
                    break;
                case 6:
                  markRootSuspended(
                    shouldTimeSlice,
                    lanes,
                    workInProgressDeferredLane,
                    !workInProgressRootDidSkipSuspendedSiblings
                  );
                  break a;
                case 2:
                  workInProgressRootRecoverableErrors = null;
                  break;
                case 3:
                case 5:
                  break;
                default:
                  throw Error(formatProdErrorMessage(329));
              }
              if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
                markRootSuspended(
                  shouldTimeSlice,
                  lanes,
                  workInProgressDeferredLane,
                  !workInProgressRootDidSkipSuspendedSiblings
                );
                if (0 !== getNextLanes(shouldTimeSlice, 0, true)) break a;
                pendingEffectsLanes = lanes;
                shouldTimeSlice.timeoutHandle = scheduleTimeout(
                  completeRootWhenReady.bind(
                    null,
                    shouldTimeSlice,
                    forceSync,
                    workInProgressRootRecoverableErrors,
                    workInProgressTransitions,
                    workInProgressRootDidIncludeRecursiveRenderUpdate,
                    lanes,
                    workInProgressDeferredLane,
                    workInProgressRootInterleavedUpdatedLanes,
                    workInProgressSuspendedRetryLanes,
                    workInProgressRootDidSkipSuspendedSiblings,
                    renderWasConcurrent,
                    "Throttled",
                    -0,
                    0
                  ),
                  exitStatus
                );
                break a;
              }
              completeRootWhenReady(
                shouldTimeSlice,
                forceSync,
                workInProgressRootRecoverableErrors,
                workInProgressTransitions,
                workInProgressRootDidIncludeRecursiveRenderUpdate,
                lanes,
                workInProgressDeferredLane,
                workInProgressRootInterleavedUpdatedLanes,
                workInProgressSuspendedRetryLanes,
                workInProgressRootDidSkipSuspendedSiblings,
                renderWasConcurrent,
                null,
                -0,
                0
              );
            }
          }
          break;
        } while (1);
        ensureRootIsScheduled(root$jscomp$0);
      }
      function completeRootWhenReady(root2, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
        root2.timeoutHandle = -1;
        var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
        suspendedCommitReason = null;
        if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
          if (suspendedCommitReason = {
            stylesheets: null,
            count: 0,
            imgCount: 0,
            imgBytes: 0,
            suspenseyImages: [],
            waitingForImages: true,
            waitingForViewTransition: false,
            unsuspend: noop$1
          }, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(
            finishedWork,
            lanes,
            suspendedCommitReason
          ), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root2.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = true, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(
            suspendedCommitReason,
            subtreeFlags
          ), null !== subtreeFlags) {
            pendingEffectsLanes = lanes;
            root2.cancelPendingCommit = subtreeFlags(
              completeRoot.bind(
                null,
                root2,
                finishedWork,
                lanes,
                recoverableErrors,
                transitions,
                didIncludeRenderPhaseUpdate,
                spawnedLane,
                updatedLanes,
                suspendedRetryLanes,
                didSkipSuspendedSiblings,
                exitStatus,
                suspendedCommitReason,
                null,
                completedRenderStartTime,
                completedRenderEndTime
              )
            );
            markRootSuspended(root2, lanes, spawnedLane, !didSkipSuspendedSiblings);
            return;
          }
        }
        completeRoot(
          root2,
          finishedWork,
          lanes,
          recoverableErrors,
          transitions,
          didIncludeRenderPhaseUpdate,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes,
          didSkipSuspendedSiblings,
          exitStatus,
          suspendedCommitReason
        );
      }
      function isRenderConsistentWithExternalStores(finishedWork) {
        for (var node = finishedWork; ; ) {
          var tag = node.tag;
          if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag)))
            for (var i = 0; i < tag.length; i++) {
              var check = tag[i], getSnapshot = check.getSnapshot;
              check = check.value;
              try {
                if (!objectIs(getSnapshot(), check)) return false;
              } catch (error) {
                return false;
              }
            }
          tag = node.child;
          if (node.subtreeFlags & 16384 && null !== tag)
            tag.return = node, node = tag;
          else {
            if (node === finishedWork) break;
            for (; null === node.sibling; ) {
              if (null === node.return || node.return === finishedWork) return true;
              node = node.return;
            }
            node.sibling.return = node.return;
            node = node.sibling;
          }
        }
        return true;
      }
      function markRootSuspended(root2, suspendedLanes, spawnedLane, didAttemptEntireTree) {
        suspendedLanes = getEntangledLanes(root2, suspendedLanes);
        suspendedLanes &= ~workInProgressRootPingedLanes;
        suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
        root2.suspendedLanes |= suspendedLanes;
        root2.pingedLanes &= ~suspendedLanes;
        didAttemptEntireTree && (root2.warmLanes |= suspendedLanes);
        didAttemptEntireTree = root2.expirationTimes;
        for (var lanes = suspendedLanes; 0 < lanes; ) {
          var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
          didAttemptEntireTree[index$6] = -1;
          lanes &= ~lane;
        }
        0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, suspendedLanes);
      }
      function flushSyncWork$1() {
        return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, false), false) : true;
      }
      function resetWorkInProgressStack() {
        if (null !== workInProgress) {
          if (0 === workInProgressSuspendedReason)
            var interruptedWork = workInProgress.return;
          else
            interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
          for (; null !== interruptedWork; )
            unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
          workInProgress = null;
        }
      }
      function prepareFreshStack(root2, lanes) {
        var timeoutHandle = root2.timeoutHandle;
        -1 !== timeoutHandle && (root2.timeoutHandle = -1, cancelTimeout(timeoutHandle));
        timeoutHandle = root2.cancelPendingCommit;
        null !== timeoutHandle && (root2.cancelPendingCommit = null, timeoutHandle());
        pendingEffectsLanes = 0;
        resetWorkInProgressStack();
        workInProgressRoot = root2;
        workInProgress = timeoutHandle = createWorkInProgress(root2.current, null);
        workInProgressRootRenderLanes = lanes;
        workInProgressSuspendedReason = 0;
        workInProgressThrownValue = null;
        workInProgressRootDidSkipSuspendedSiblings = false;
        workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root2, lanes);
        workInProgressRootDidAttachPingListener = false;
        workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
        workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
        workInProgressRootDidIncludeRecursiveRenderUpdate = false;
        entangledRenderLanes = getEntangledLanes(root2, lanes);
        finishQueueingConcurrentUpdates();
        return timeoutHandle;
      }
      function handleThrow(root2, thrownValue) {
        currentlyRenderingFiber = null;
        ReactSharedInternals.H = ContextOnlyDispatcher;
        thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
        workInProgressThrownValue = thrownValue;
        null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(
          root2,
          createCapturedValueAtFiber(thrownValue, root2.current)
        ));
      }
      function shouldRemainOnPreviousScreen() {
        var handler = suspenseHandlerStackCursor.current;
        return null === handler ? true : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? true : false : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : false;
      }
      function pushDispatcher() {
        var prevDispatcher = ReactSharedInternals.H;
        ReactSharedInternals.H = ContextOnlyDispatcher;
        return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
      }
      function pushAsyncDispatcher() {
        var prevAsyncDispatcher = ReactSharedInternals.A;
        ReactSharedInternals.A = DefaultAsyncDispatcher;
        return prevAsyncDispatcher;
      }
      function renderDidSuspendDelayIfPossible() {
        workInProgressRootExitStatus = 4;
        workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = true);
        0 === (workInProgressRootSkippedLanes & 134217727) && 0 === (workInProgressRootInterleavedUpdatedLanes & 134217727) || null === workInProgressRoot || markRootSuspended(
          workInProgressRoot,
          workInProgressRootRenderLanes,
          workInProgressDeferredLane,
          false
        );
      }
      function renderRootSync(root2, lanes, shouldYieldForPrerendering) {
        var prevExecutionContext = executionContext;
        executionContext |= 2;
        var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
        if (workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes)
          workInProgressTransitions = null, prepareFreshStack(root2, lanes);
        lanes = false;
        var exitStatus = workInProgressRootExitStatus;
        a: do
          try {
            if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
              var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
              switch (workInProgressSuspendedReason) {
                case 8:
                  resetWorkInProgressStack();
                  exitStatus = 6;
                  break a;
                case 3:
                case 2:
                case 9:
                case 6:
                  null === suspenseHandlerStackCursor.current && (lanes = true);
                  var reason = workInProgressSuspendedReason;
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
                  if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
                    exitStatus = 0;
                    break a;
                  }
                  break;
                default:
                  reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
              }
            }
            workLoopSync();
            exitStatus = workInProgressRootExitStatus;
            break;
          } catch (thrownValue$184) {
            handleThrow(root2, thrownValue$184);
          }
        while (1);
        lanes && root2.shellSuspendCounter++;
        lastContextDependency = currentlyRenderingFiber$1 = null;
        executionContext = prevExecutionContext;
        ReactSharedInternals.H = prevDispatcher;
        ReactSharedInternals.A = prevAsyncDispatcher;
        null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
        return exitStatus;
      }
      function workLoopSync() {
        for (; null !== workInProgress; ) performUnitOfWork(workInProgress);
      }
      function renderRootConcurrent(root2, lanes) {
        var prevExecutionContext = executionContext;
        executionContext |= 2;
        var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
        workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root2, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(
          root2,
          lanes
        );
        a: do
          try {
            if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
              lanes = workInProgress;
              var thrownValue = workInProgressThrownValue;
              b: switch (workInProgressSuspendedReason) {
                case 1:
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, lanes, thrownValue, 1);
                  break;
                case 2:
                case 9:
                  if (isThenableResolved(thrownValue)) {
                    workInProgressSuspendedReason = 0;
                    workInProgressThrownValue = null;
                    replaySuspendedUnitOfWork(lanes);
                    break;
                  }
                  lanes = function() {
                    2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root2 || (workInProgressSuspendedReason = 7);
                    ensureRootIsScheduled(root2);
                  };
                  thrownValue.then(lanes, lanes);
                  break a;
                case 3:
                  workInProgressSuspendedReason = 7;
                  break a;
                case 4:
                  workInProgressSuspendedReason = 5;
                  break a;
                case 7:
                  isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 7));
                  break;
                case 5:
                  var resource = null;
                  switch (workInProgress.tag) {
                    case 26:
                      resource = workInProgress.memoizedState;
                    case 5:
                    case 27:
                      var hostFiber = workInProgress;
                      if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
                        workInProgressSuspendedReason = 0;
                        workInProgressThrownValue = null;
                        var sibling = hostFiber.sibling;
                        if (null !== sibling) workInProgress = sibling;
                        else {
                          var returnFiber = hostFiber.return;
                          null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
                        }
                        break b;
                      }
                  }
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, lanes, thrownValue, 5);
                  break;
                case 6:
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, lanes, thrownValue, 6);
                  break;
                case 8:
                  resetWorkInProgressStack();
                  workInProgressRootExitStatus = 6;
                  break a;
                default:
                  throw Error(formatProdErrorMessage(462));
              }
            }
            workLoopConcurrentByScheduler();
            break;
          } catch (thrownValue$186) {
            handleThrow(root2, thrownValue$186);
          }
        while (1);
        lastContextDependency = currentlyRenderingFiber$1 = null;
        ReactSharedInternals.H = prevDispatcher;
        ReactSharedInternals.A = prevAsyncDispatcher;
        executionContext = prevExecutionContext;
        if (null !== workInProgress) return 0;
        workInProgressRoot = null;
        workInProgressRootRenderLanes = 0;
        finishQueueingConcurrentUpdates();
        return workInProgressRootExitStatus;
      }
      function workLoopConcurrentByScheduler() {
        for (; null !== workInProgress && !shouldYield(); )
          performUnitOfWork(workInProgress);
      }
      function performUnitOfWork(unitOfWork) {
        var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
        unitOfWork.memoizedProps = unitOfWork.pendingProps;
        null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
      }
      function replaySuspendedUnitOfWork(unitOfWork) {
        var next = unitOfWork;
        var current = next.alternate;
        switch (next.tag) {
          case 15:
          case 0:
            next = replayFunctionComponent(
              current,
              next,
              next.pendingProps,
              next.type,
              void 0,
              workInProgressRootRenderLanes
            );
            break;
          case 11:
            next = replayFunctionComponent(
              current,
              next,
              next.pendingProps,
              next.type.render,
              next.ref,
              workInProgressRootRenderLanes
            );
            break;
          case 5:
            resetHooksOnUnwind(next);
            var fiber = next;
            fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = true));
          default:
            unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
        }
        unitOfWork.memoizedProps = unitOfWork.pendingProps;
        null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
      }
      function throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, suspendedReason) {
        lastContextDependency = currentlyRenderingFiber$1 = null;
        resetHooksOnUnwind(unitOfWork);
        thenableState$1 = null;
        thenableIndexCounter$1 = 0;
        var returnFiber = unitOfWork.return;
        try {
          if (throwException(
            root2,
            returnFiber,
            unitOfWork,
            thrownValue,
            workInProgressRootRenderLanes
          )) {
            workInProgressRootExitStatus = 1;
            logUncaughtError(
              root2,
              createCapturedValueAtFiber(thrownValue, root2.current)
            );
            workInProgress = null;
            return;
          }
        } catch (error) {
          if (null !== returnFiber) throw workInProgress = returnFiber, error;
          workInProgressRootExitStatus = 1;
          logUncaughtError(
            root2,
            createCapturedValueAtFiber(thrownValue, root2.current)
          );
          workInProgress = null;
          return;
        }
        if (unitOfWork.flags & 32768) {
          if (isHydrating || 1 === suspendedReason) root2 = true;
          else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912))
            root2 = false;
          else if (workInProgressRootDidSkipSuspendedSiblings = root2 = true, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason)
            suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
          unwindUnitOfWork(unitOfWork, root2);
        } else completeUnitOfWork(unitOfWork);
      }
      function completeUnitOfWork(unitOfWork) {
        var completedWork = unitOfWork;
        do {
          if (0 !== (completedWork.flags & 32768)) {
            unwindUnitOfWork(
              completedWork,
              workInProgressRootDidSkipSuspendedSiblings
            );
            return;
          }
          unitOfWork = completedWork.return;
          var next = completeWork(
            completedWork.alternate,
            completedWork,
            entangledRenderLanes
          );
          if (null !== next) {
            workInProgress = next;
            return;
          }
          completedWork = completedWork.sibling;
          if (null !== completedWork) {
            workInProgress = completedWork;
            return;
          }
          workInProgress = completedWork = unitOfWork;
        } while (null !== completedWork);
        0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
      }
      function unwindUnitOfWork(unitOfWork, skipSiblings) {
        do {
          var next = unwindWork(unitOfWork.alternate, unitOfWork);
          if (null !== next) {
            next.flags &= 32767;
            workInProgress = next;
            return;
          }
          next = unitOfWork.return;
          null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
          if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
            workInProgress = unitOfWork;
            return;
          }
          workInProgress = unitOfWork = next;
        } while (null !== unitOfWork);
        workInProgressRootExitStatus = 6;
        workInProgress = null;
      }
      function completeRoot(root2, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
        root2.cancelPendingCommit = null;
        do
          flushPendingEffects();
        while (0 !== pendingEffectsStatus);
        if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
        if (null !== finishedWork) {
          if (finishedWork === root2.current) throw Error(formatProdErrorMessage(177));
          root2 === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
          pendingFinishedWork = finishedWork;
          pendingEffectsRoot = root2;
          pendingEffectsLanes = lanes;
          pendingPassiveTransitions = transitions;
          pendingRecoverableErrors = recoverableErrors;
          commitRoot(
            root2,
            finishedWork,
            lanes,
            spawnedLane,
            updatedLanes,
            suspendedRetryLanes,
            suspendedState
          );
        }
      }
      function commitRoot(root2, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
        var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
        pendingEffectsRemainingLanes = remainingLanes;
        remainingLanes |= concurrentlyUpdatedLanes;
        markRootFinished(
          root2,
          lanes,
          remainingLanes,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes
        );
        pendingViewTransitionEvents = null;
        (lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root2), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
        0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root2.callbackNode = null, root2.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
          flushPassiveEffects();
          return null;
        })) : (root2.callbackNode = null, root2.callbackPriority = 0);
        shouldStartViewTransition = false;
        spawnedLane = 0 !== (finishedWork.flags & 13878);
        if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
          spawnedLane = ReactSharedInternals.T;
          ReactSharedInternals.T = null;
          updatedLanes = ReactDOMSharedInternals.p;
          ReactDOMSharedInternals.p = 2;
          suspendedRetryLanes = executionContext;
          executionContext |= 4;
          try {
            commitBeforeMutationEffects(root2, finishedWork, lanes);
          } finally {
            executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
          }
        }
        pendingEffectsStatus = 1;
        shouldStartViewTransition ? pendingViewTransition = startViewTransition(
          suspendedState,
          root2.containerInfo,
          pendingTransitionTypes,
          flushMutationEffects,
          flushLayoutEffects,
          flushAfterMutationEffects,
          flushSpawnedWork,
          flushPassiveEffects,
          reportViewTransitionError,
          null,
          null
        ) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
      }
      function reportViewTransitionError(error) {
        if (0 !== pendingEffectsStatus) {
          var onRecoverableError = pendingEffectsRoot.onRecoverableError;
          onRecoverableError(error, { componentStack: null });
        }
      }
      function flushAfterMutationEffects() {
        3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
      }
      function flushMutationEffects() {
        if (1 === pendingEffectsStatus) {
          pendingEffectsStatus = 0;
          var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
          if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
            rootMutationHasEffect = ReactSharedInternals.T;
            ReactSharedInternals.T = null;
            var previousPriority = ReactDOMSharedInternals.p;
            ReactDOMSharedInternals.p = 2;
            var prevExecutionContext = executionContext;
            executionContext |= 4;
            try {
              inUpdateViewTransition = rootViewTransitionAffected = false;
              commitMutationEffectsOnFiber(finishedWork, root2, lanes);
              lanes = selectionInformation;
              var curFocusedElem = getActiveElementDeep(root2.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
              if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(
                priorFocusedElem.ownerDocument.documentElement,
                priorFocusedElem
              )) {
                if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
                  var start = priorSelectionRange.start, end = priorSelectionRange.end;
                  void 0 === end && (end = start);
                  if ("selectionStart" in priorFocusedElem)
                    priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(
                      end,
                      priorFocusedElem.value.length
                    );
                  else {
                    var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
                    if (win.getSelection) {
                      var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
                      !selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
                      var startMarker = getNodeForCharacterOffset(
                        priorFocusedElem,
                        start$jscomp$0
                      ), endMarker = getNodeForCharacterOffset(
                        priorFocusedElem,
                        end$jscomp$0
                      );
                      if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
                        var range = doc.createRange();
                        range.setStart(startMarker.node, startMarker.offset);
                        selection.removeAllRanges();
                        start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
                      }
                    }
                  }
                }
                doc = [];
                for (selection = priorFocusedElem; selection = selection.parentNode; )
                  1 === selection.nodeType && doc.push({
                    element: selection,
                    left: selection.scrollLeft,
                    top: selection.scrollTop
                  });
                "function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
                for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
                  var info = doc[priorFocusedElem];
                  info.element.scrollLeft = info.left;
                  info.element.scrollTop = info.top;
                }
              }
              _enabled = !!eventsEnabled;
              selectionInformation = eventsEnabled = null;
            } finally {
              executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
            }
          }
          root2.current = finishedWork;
          pendingEffectsStatus = 2;
        }
      }
      function flushLayoutEffects() {
        if (2 === pendingEffectsStatus) {
          pendingEffectsStatus = 0;
          var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
          if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
            rootHasLayoutEffect = ReactSharedInternals.T;
            ReactSharedInternals.T = null;
            var previousPriority = ReactDOMSharedInternals.p;
            ReactDOMSharedInternals.p = 2;
            var prevExecutionContext = executionContext;
            executionContext |= 4;
            try {
              commitLayoutEffectOnFiber(root2, finishedWork.alternate, finishedWork);
            } finally {
              executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
            }
          }
          pendingEffectsStatus = 3;
        }
      }
      function flushSpawnedWork() {
        if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
          pendingEffectsStatus = 0;
          var committedViewTransition = pendingViewTransition;
          pendingViewTransition = null;
          requestPaint();
          var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
          0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root2, root2.pendingLanes));
          passiveSubtreeMask = root2.pendingLanes;
          0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
          lanesToEventPriority(lanes);
          finishedWork = finishedWork.stateNode;
          if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot)
            try {
              injectedHook.onCommitFiberRoot(
                rendererID,
                finishedWork,
                void 0,
                128 === (finishedWork.current.flags & 128)
              );
            } catch (err) {
            }
          if (null !== recoverableErrors) {
            finishedWork = ReactSharedInternals.T;
            passiveSubtreeMask = ReactDOMSharedInternals.p;
            ReactDOMSharedInternals.p = 2;
            ReactSharedInternals.T = null;
            try {
              for (var onRecoverableError = root2.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
                var recoverableError = recoverableErrors[i];
                onRecoverableError(recoverableError.value, {
                  componentStack: recoverableError.stack
                });
              }
            } finally {
              ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
            }
          }
          recoverableErrors = pendingViewTransitionEvents;
          onRecoverableError = pendingTransitionTypes;
          pendingTransitionTypes = null;
          if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition))
            for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++)
              finishedWork = (0, recoverableErrors[recoverableError])(
                onRecoverableError
              ), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
          0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
          ensureRootIsScheduled(root2);
          passiveSubtreeMask = root2.pendingLanes;
          0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root2 === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root2) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
          flushSyncWorkAcrossRoots_impl(0, false);
        }
      }
      function releaseRootPooledCache(root2, remainingLanes) {
        0 === (root2.pooledCacheLanes &= remainingLanes) && (remainingLanes = root2.pooledCache, null != remainingLanes && (root2.pooledCache = null, releaseCache(remainingLanes)));
      }
      function flushPendingEffects() {
        null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
        flushMutationEffects();
        flushLayoutEffects();
        flushSpawnedWork();
        return flushPassiveEffects();
      }
      function flushPassiveEffects() {
        if (5 !== pendingEffectsStatus) return false;
        var root2 = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
        pendingEffectsRemainingLanes = 0;
        var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
        try {
          ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
          ReactSharedInternals.T = null;
          renderPriority = pendingPassiveTransitions;
          pendingPassiveTransitions = null;
          var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
          pendingEffectsStatus = 0;
          pendingFinishedWork = pendingEffectsRoot = null;
          pendingEffectsLanes = 0;
          if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          commitPassiveUnmountOnFiber(root$jscomp$0.current);
          commitPassiveMountOnFiber(
            root$jscomp$0,
            root$jscomp$0.current,
            lanes,
            renderPriority
          );
          executionContext = prevExecutionContext;
          flushSyncWorkAcrossRoots_impl(0, false);
          if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot)
            try {
              injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
            } catch (err) {
            }
          return true;
        } finally {
          ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root2, remainingLanes);
        }
      }
      function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
        sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
        sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
        rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
        null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
      }
      function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
        if (3 === sourceFiber.tag)
          captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
        else
          for (; null !== nearestMountedAncestor; ) {
            if (3 === nearestMountedAncestor.tag) {
              captureCommitPhaseErrorOnRoot(
                nearestMountedAncestor,
                sourceFiber,
                error
              );
              break;
            } else if (1 === nearestMountedAncestor.tag) {
              var instance = nearestMountedAncestor.stateNode;
              if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
                sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
                error = createClassErrorUpdate(2);
                instance = enqueueUpdate(nearestMountedAncestor, error, 2);
                null !== instance && (initializeClassErrorUpdate(
                  error,
                  instance,
                  nearestMountedAncestor,
                  sourceFiber
                ), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
                break;
              }
            }
            nearestMountedAncestor = nearestMountedAncestor.return;
          }
      }
      function attachPingListener(root2, wakeable, lanes) {
        var pingCache = root2.pingCache;
        if (null === pingCache) {
          pingCache = root2.pingCache = new PossiblyWeakMap();
          var threadIDs = /* @__PURE__ */ new Set();
          pingCache.set(wakeable, threadIDs);
        } else
          threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
        threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = true, threadIDs.add(lanes), root2 = pingSuspendedRoot.bind(null, root2, wakeable, lanes), wakeable.then(root2, root2));
      }
      function pingSuspendedRoot(root2, wakeable, pingedLanes) {
        var pingCache = root2.pingCache;
        null !== pingCache && pingCache.delete(wakeable);
        root2.pingedLanes |= root2.suspendedLanes & pingedLanes;
        root2.warmLanes &= ~pingedLanes;
        workInProgressRoot === root2 && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root2, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
        ensureRootIsScheduled(root2);
      }
      function retryTimedOutBoundary(boundaryFiber, retryLane) {
        0 === retryLane && (retryLane = claimNextRetryLane());
        boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
        null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
      }
      function retryDehydratedSuspenseBoundary(boundaryFiber) {
        var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
        null !== suspenseState && (retryLane = suspenseState.retryLane);
        retryTimedOutBoundary(boundaryFiber, retryLane);
      }
      function resolveRetryWakeable(boundaryFiber, wakeable) {
        var retryLane = 0;
        switch (boundaryFiber.tag) {
          case 31:
          case 13:
            var retryCache = boundaryFiber.stateNode;
            var suspenseState = boundaryFiber.memoizedState;
            null !== suspenseState && (retryLane = suspenseState.retryLane);
            break;
          case 19:
            retryCache = boundaryFiber.stateNode;
            break;
          case 22:
            retryCache = boundaryFiber.stateNode._retryCache;
            break;
          default:
            throw Error(formatProdErrorMessage(314));
        }
        null !== retryCache && retryCache.delete(wakeable);
        retryTimedOutBoundary(boundaryFiber, retryLane);
      }
      function scheduleCallback$1(priorityLevel, callback) {
        return scheduleCallback$3(priorityLevel, callback);
      }
      var firstScheduledRoot = null;
      var lastScheduledRoot = null;
      var didScheduleMicrotask = false;
      var mightHavePendingSyncWork = false;
      var isFlushingWork = false;
      var currentEventTransitionLane = 0;
      function ensureRootIsScheduled(root2) {
        root2 !== lastScheduledRoot && null === root2.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root2 : lastScheduledRoot = lastScheduledRoot.next = root2);
        mightHavePendingSyncWork = true;
        didScheduleMicrotask || (didScheduleMicrotask = true, scheduleImmediateRootScheduleTask());
      }
      function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
        if (!isFlushingWork && mightHavePendingSyncWork) {
          isFlushingWork = true;
          do {
            var didPerformSomeWork = false;
            for (var root$190 = firstScheduledRoot; null !== root$190; ) {
              if (!onlyLegacy)
                if (0 !== syncTransitionLanes) {
                  var pendingLanes = root$190.pendingLanes;
                  if (0 === pendingLanes) var JSCompiler_inline_result = 0;
                  else {
                    var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
                    JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
                    JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
                    JSCompiler_inline_result = JSCompiler_inline_result & 201326741 ? JSCompiler_inline_result & 201326741 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
                  }
                  0 !== JSCompiler_inline_result && (didPerformSomeWork = true, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
                } else
                  JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(
                    root$190,
                    root$190 === workInProgressRoot ? JSCompiler_inline_result : 0,
                    null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle
                  ), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = true, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
              root$190 = root$190.next;
            }
          } while (didPerformSomeWork);
          isFlushingWork = false;
        }
      }
      function processRootScheduleInImmediateTask() {
        processRootScheduleInMicrotask();
      }
      function processRootScheduleInMicrotask() {
        mightHavePendingSyncWork = didScheduleMicrotask = false;
        var syncTransitionLanes = 0;
        0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
        for (var currentTime = now(), prev = null, root2 = firstScheduledRoot; null !== root2; ) {
          var next = root2.next, nextLanes = scheduleTaskForRootDuringMicrotask(root2, currentTime);
          if (0 === nextLanes)
            root2.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
          else if (prev = root2, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3))
            mightHavePendingSyncWork = true;
          root2 = next;
        }
        0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, false);
        0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
      }
      function scheduleTaskForRootDuringMicrotask(root2, currentTime) {
        for (var suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes, expirationTimes = root2.expirationTimes, lanes = root2.pendingLanes & -62914561; 0 < lanes; ) {
          var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
          if (-1 === expirationTime) {
            if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes))
              expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
          } else expirationTime <= currentTime && (root2.expiredLanes |= lane);
          lanes &= ~lane;
        }
        currentTime = workInProgressRoot;
        suspendedLanes = workInProgressRootRenderLanes;
        suspendedLanes = getNextLanes(
          root2,
          root2 === currentTime ? suspendedLanes : 0,
          null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
        );
        pingedLanes = root2.callbackNode;
        if (0 === suspendedLanes || root2 === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
          return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root2.callbackNode = null, root2.callbackPriority = 0;
        if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root2, suspendedLanes)) {
          currentTime = suspendedLanes & -suspendedLanes;
          if (currentTime === root2.callbackPriority) return currentTime;
          null !== pingedLanes && cancelCallback$1(pingedLanes);
          switch (lanesToEventPriority(suspendedLanes)) {
            case 2:
            case 8:
              suspendedLanes = UserBlockingPriority;
              break;
            case 32:
              suspendedLanes = NormalPriority$1;
              break;
            case 268435456:
              suspendedLanes = IdlePriority;
              break;
            default:
              suspendedLanes = NormalPriority$1;
          }
          pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root2);
          suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
          root2.callbackPriority = currentTime;
          root2.callbackNode = suspendedLanes;
          return currentTime;
        }
        null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
        root2.callbackPriority = 2;
        root2.callbackNode = null;
        return 2;
      }
      function performWorkOnRootViaSchedulerTask(root2, didTimeout) {
        if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus)
          return root2.callbackNode = null, root2.callbackPriority = 0, null;
        var originalCallbackNode = root2.callbackNode;
        if (flushPendingEffects() && root2.callbackNode !== originalCallbackNode)
          return null;
        var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
        workInProgressRootRenderLanes$jscomp$0 = getNextLanes(
          root2,
          root2 === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0,
          null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
        );
        if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
        performWorkOnRoot(root2, workInProgressRootRenderLanes$jscomp$0, didTimeout);
        scheduleTaskForRootDuringMicrotask(root2, now());
        return null != root2.callbackNode && root2.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root2) : null;
      }
      function performSyncWorkOnRoot(root2, lanes) {
        if (flushPendingEffects()) return null;
        performWorkOnRoot(root2, lanes, true);
      }
      function scheduleImmediateRootScheduleTask() {
        scheduleMicrotask(function() {
          0 !== (executionContext & 6) ? scheduleCallback$3(
            ImmediatePriority,
            processRootScheduleInImmediateTask
          ) : processRootScheduleInMicrotask();
        });
      }
      function requestTransitionLane() {
        if (0 === currentEventTransitionLane) {
          var actionScopeLane = currentEntangledLane;
          0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
          currentEventTransitionLane = actionScopeLane;
        }
        return currentEventTransitionLane;
      }
      function coerceFormActionProp(actionProp) {
        return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
      }
      function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
        if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
          var action = coerceFormActionProp(
            (nativeEventTarget[internalPropsKey] || null).action
          ), submitter = nativeEvent.submitter;
          submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
          var event = new SyntheticEvent(
            "action",
            "action",
            null,
            nativeEvent,
            nativeEventTarget
          );
          dispatchQueue.push({
            event,
            listeners: [
              {
                instance: null,
                listener: function() {
                  if (nativeEvent.defaultPrevented) {
                    if (0 !== currentEventTransitionLane) {
                      var formData = new FormData(nativeEventTarget, submitter);
                      startHostTransition(
                        maybeTargetInst,
                        {
                          pending: true,
                          data: formData,
                          method: nativeEventTarget.method,
                          action
                        },
                        null,
                        formData
                      );
                    }
                  } else
                    "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(
                      maybeTargetInst,
                      {
                        pending: true,
                        data: formData,
                        method: nativeEventTarget.method,
                        action
                      },
                      action,
                      formData
                    ));
                },
                currentTarget: nativeEventTarget
              }
            ]
          });
        }
      }
      for (i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
        eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667], domEventName$jscomp$inline_1669 = eventName$jscomp$inline_1668.toLowerCase(), capitalizedEvent$jscomp$inline_1670 = eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1);
        registerSimpleEvent(
          domEventName$jscomp$inline_1669,
          "on" + capitalizedEvent$jscomp$inline_1670
        );
      }
      var eventName$jscomp$inline_1668;
      var domEventName$jscomp$inline_1669;
      var capitalizedEvent$jscomp$inline_1670;
      var i$jscomp$inline_1667;
      registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
      registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
      registerSimpleEvent(ANIMATION_START, "onAnimationStart");
      registerSimpleEvent("dblclick", "onDoubleClick");
      registerSimpleEvent("focusin", "onFocus");
      registerSimpleEvent("focusout", "onBlur");
      registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
      registerSimpleEvent(TRANSITION_START, "onTransitionStart");
      registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
      registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
      registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
      registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
      registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
      registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
      registerTwoPhaseEvent(
        "onChange",
        "change click focusin focusout input keydown keyup selectionchange".split(" ")
      );
      registerTwoPhaseEvent(
        "onSelect",
        "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
          " "
        )
      );
      registerTwoPhaseEvent("onBeforeInput", [
        "compositionend",
        "keypress",
        "textInput",
        "paste"
      ]);
      registerTwoPhaseEvent(
        "onCompositionEnd",
        "compositionend focusout keydown keypress keyup mousedown".split(" ")
      );
      registerTwoPhaseEvent(
        "onCompositionStart",
        "compositionstart focusout keydown keypress keyup mousedown".split(" ")
      );
      registerTwoPhaseEvent(
        "onCompositionUpdate",
        "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
      );
      var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " "
      );
      var nonDelegatedEvents = new Set(
        "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes)
      );
      function processDispatchQueue(dispatchQueue, eventSystemFlags) {
        eventSystemFlags = 0 !== (eventSystemFlags & 4);
        for (var i = 0; i < dispatchQueue.length; i++) {
          var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
          _dispatchQueue$i = _dispatchQueue$i.listeners;
          a: {
            var previousInstance = void 0;
            if (eventSystemFlags)
              for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
                var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
                _dispatchListeners$i = _dispatchListeners$i.listener;
                if (instance !== previousInstance && event.isPropagationStopped())
                  break a;
                previousInstance = _dispatchListeners$i;
                event.currentTarget = currentTarget;
                try {
                  previousInstance(event);
                } catch (error) {
                  reportGlobalError(error);
                }
                event.currentTarget = null;
                previousInstance = instance;
              }
            else
              for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
                _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
                instance = _dispatchListeners$i.instance;
                currentTarget = _dispatchListeners$i.currentTarget;
                _dispatchListeners$i = _dispatchListeners$i.listener;
                if (instance !== previousInstance && event.isPropagationStopped())
                  break a;
                previousInstance = _dispatchListeners$i;
                event.currentTarget = currentTarget;
                try {
                  previousInstance(event);
                } catch (error) {
                  reportGlobalError(error);
                }
                event.currentTarget = null;
                previousInstance = instance;
              }
          }
        }
      }
      function listenToNonDelegatedEvent(domEventName, targetElement) {
        var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
        void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
        var listenerSetKey = domEventName + "__bubble";
        JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, false), JSCompiler_inline_result.add(listenerSetKey));
      }
      function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
        var eventSystemFlags = 0;
        isCapturePhaseListener && (eventSystemFlags |= 4);
        addTrappedEventListener(
          target,
          domEventName,
          eventSystemFlags,
          isCapturePhaseListener
        );
      }
      var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
      function listenToAllSupportedEvents(rootContainerElement) {
        if (!rootContainerElement[listeningMarker]) {
          rootContainerElement[listeningMarker] = true;
          allNativeEvents.forEach(function(domEventName) {
            "selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, false, rootContainerElement), listenToNativeEvent(domEventName, true, rootContainerElement));
          });
          var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
          null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = true, listenToNativeEvent("selectionchange", false, ownerDocument));
        }
      }
      function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
        switch (getEventPriority(domEventName)) {
          case 2:
            var listenerWrapper = dispatchDiscreteEvent;
            break;
          case 8:
            listenerWrapper = dispatchContinuousEvent;
            break;
          default:
            listenerWrapper = dispatchEvent;
        }
        eventSystemFlags = listenerWrapper.bind(
          null,
          domEventName,
          eventSystemFlags,
          targetContainer
        );
        listenerWrapper = void 0;
        !passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = true);
        isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          capture: true,
          passive: listenerWrapper
        }) : targetContainer.addEventListener(domEventName, eventSystemFlags, true) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          passive: listenerWrapper
        }) : targetContainer.addEventListener(domEventName, eventSystemFlags, false);
      }
      function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
        var ancestorInst = targetInst$jscomp$0;
        if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0)
          a: for (; ; ) {
            if (null === targetInst$jscomp$0) return;
            var nodeTag = targetInst$jscomp$0.tag;
            if (3 === nodeTag || 4 === nodeTag) {
              var container = targetInst$jscomp$0.stateNode.containerInfo;
              if (container === targetContainer) break;
              if (4 === nodeTag)
                for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag; ) {
                  var grandTag = nodeTag.tag;
                  if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer)
                    return;
                  nodeTag = nodeTag.return;
                }
              for (; null !== container; ) {
                nodeTag = getClosestInstanceFromNode(container);
                if (null === nodeTag) return;
                grandTag = nodeTag.tag;
                if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
                  targetInst$jscomp$0 = ancestorInst = nodeTag;
                  continue a;
                }
                container = container.parentNode;
              }
            }
            targetInst$jscomp$0 = targetInst$jscomp$0.return;
          }
        batchedUpdates$1(function() {
          var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
          a: {
            var reactName = topLevelEventsToReactNames.get(domEventName);
            if (void 0 !== reactName) {
              var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
              switch (domEventName) {
                case "keypress":
                  if (0 === getEventCharCode(nativeEvent)) break a;
                case "keydown":
                case "keyup":
                  SyntheticEventCtor = SyntheticKeyboardEvent;
                  break;
                case "focusin":
                  reactEventType = "focus";
                  SyntheticEventCtor = SyntheticFocusEvent;
                  break;
                case "focusout":
                  reactEventType = "blur";
                  SyntheticEventCtor = SyntheticFocusEvent;
                  break;
                case "beforeblur":
                case "afterblur":
                  SyntheticEventCtor = SyntheticFocusEvent;
                  break;
                case "click":
                  if (2 === nativeEvent.button) break a;
                case "auxclick":
                case "dblclick":
                case "mousedown":
                case "mousemove":
                case "mouseup":
                case "mouseout":
                case "mouseover":
                case "contextmenu":
                  SyntheticEventCtor = SyntheticMouseEvent;
                  break;
                case "drag":
                case "dragend":
                case "dragenter":
                case "dragexit":
                case "dragleave":
                case "dragover":
                case "dragstart":
                case "drop":
                  SyntheticEventCtor = SyntheticDragEvent;
                  break;
                case "touchcancel":
                case "touchend":
                case "touchmove":
                case "touchstart":
                  SyntheticEventCtor = SyntheticTouchEvent;
                  break;
                case ANIMATION_END:
                case ANIMATION_ITERATION:
                case ANIMATION_START:
                  SyntheticEventCtor = SyntheticAnimationEvent;
                  break;
                case TRANSITION_END:
                  SyntheticEventCtor = SyntheticTransitionEvent;
                  break;
                case "scroll":
                case "scrollend":
                  SyntheticEventCtor = SyntheticUIEvent;
                  break;
                case "wheel":
                  SyntheticEventCtor = SyntheticWheelEvent;
                  break;
                case "copy":
                case "cut":
                case "paste":
                  SyntheticEventCtor = SyntheticClipboardEvent;
                  break;
                case "gotpointercapture":
                case "lostpointercapture":
                case "pointercancel":
                case "pointerdown":
                case "pointermove":
                case "pointerout":
                case "pointerover":
                case "pointerup":
                  SyntheticEventCtor = SyntheticPointerEvent;
                  break;
                case "submit":
                  SyntheticEventCtor = SyntheticSubmitEvent;
                  break;
                case "toggle":
                case "beforetoggle":
                  SyntheticEventCtor = SyntheticToggleEvent;
              }
              var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
              inCapturePhase = [];
              for (var instance = targetInst, lastHostComponent; null !== instance; ) {
                var _instance = instance;
                lastHostComponent = _instance.stateNode;
                _instance = _instance.tag;
                5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(
                  createDispatchListener(instance, _instance, lastHostComponent)
                ));
                if (accumulateTargetOnly) break;
                instance = instance.return;
              }
              0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(
                reactName,
                reactEventType,
                null,
                nativeEvent,
                nativeEventTarget
              ), dispatchQueue.push({ event: reactName, listeners: inCapturePhase }));
            }
          }
          if (0 === (eventSystemFlags & 7)) {
            a: {
              SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
              reactName = "mouseout" === domEventName || "pointerout" === domEventName;
              if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey]))
                break a;
              if (reactName || SyntheticEventCtor) {
                reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
                if (reactName) {
                  if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase))
                    SyntheticEventCtor = null;
                } else reactName = null, SyntheticEventCtor = targetInst;
                if (reactName !== SyntheticEventCtor) {
                  inCapturePhase = SyntheticMouseEvent;
                  _instance = "onMouseLeave";
                  reactEventName = "onMouseEnter";
                  instance = "mouse";
                  if ("pointerout" === domEventName || "pointerover" === domEventName)
                    inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
                  accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
                  lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
                  reactEventType = new inCapturePhase(
                    _instance,
                    instance + "leave",
                    reactName,
                    nativeEvent,
                    nativeEventTarget
                  );
                  reactEventType.target = accumulateTargetOnly;
                  reactEventType.relatedTarget = lastHostComponent;
                  _instance = null;
                  getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(
                    reactEventName,
                    instance + "enter",
                    SyntheticEventCtor,
                    nativeEvent,
                    nativeEventTarget
                  ), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
                  accumulateTargetOnly = _instance;
                  inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(
                    reactName,
                    SyntheticEventCtor,
                    getParent
                  ) : null;
                  null !== reactName && accumulateEnterLeaveListenersForEvent(
                    dispatchQueue,
                    reactEventType,
                    reactName,
                    inCapturePhase,
                    false
                  );
                  null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(
                    dispatchQueue,
                    accumulateTargetOnly,
                    SyntheticEventCtor,
                    inCapturePhase,
                    true
                  );
                }
              }
            }
            a: {
              reactName = targetInst ? getNodeFromInstance(targetInst) : window;
              SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
              if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type)
                var getTargetInstFunc = getTargetInstForChangeEvent;
              else if (isTextInputElement(reactName))
                if (isInputEventSupported)
                  getTargetInstFunc = getTargetInstForInputOrChangeEvent;
                else {
                  getTargetInstFunc = getTargetInstForInputEventPolyfill;
                  var handleEventFunc = handleEventsForInputEventPolyfill;
                }
              else
                SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
              if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
                createAndAccumulateChangeEvent(
                  dispatchQueue,
                  getTargetInstFunc,
                  nativeEvent,
                  nativeEventTarget
                );
                break a;
              }
              handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
            }
            handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
            switch (domEventName) {
              case "focusin":
                if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable)
                  activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
                break;
              case "focusout":
                lastSelection = activeElementInst = activeElement = null;
                break;
              case "mousedown":
                mouseDown = true;
                break;
              case "contextmenu":
              case "mouseup":
              case "dragend":
                mouseDown = false;
                constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
                break;
              case "selectionchange":
                if (skipSelectionChangeEvent) break;
              case "keydown":
              case "keyup":
                constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
            }
            var fallbackData;
            if (canUseCompositionEvent)
              b: {
                switch (domEventName) {
                  case "compositionstart":
                    var eventType = "onCompositionStart";
                    break b;
                  case "compositionend":
                    eventType = "onCompositionEnd";
                    break b;
                  case "compositionupdate":
                    eventType = "onCompositionUpdate";
                    break b;
                }
                eventType = void 0;
              }
            else
              isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
            eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = true)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(
              eventType,
              domEventName,
              null,
              nativeEvent,
              nativeEventTarget
            ), dispatchQueue.push({ event: eventType, listeners: handleEventFunc }), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
            if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent))
              eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent(
                "onBeforeInput",
                "beforeinput",
                null,
                nativeEvent,
                nativeEventTarget
              ), dispatchQueue.push({
                event: handleEventFunc,
                listeners: eventType
              }), handleEventFunc.data = fallbackData);
            extractEvents$1(
              dispatchQueue,
              domEventName,
              targetInst,
              nativeEvent,
              nativeEventTarget
            );
          }
          processDispatchQueue(dispatchQueue, eventSystemFlags);
        });
      }
      function createDispatchListener(instance, listener, currentTarget) {
        return {
          instance,
          listener,
          currentTarget
        };
      }
      function accumulateTwoPhaseListeners(targetFiber, reactName) {
        for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber; ) {
          var _instance2 = targetFiber, stateNode = _instance2.stateNode;
          _instance2 = _instance2.tag;
          5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(
            createDispatchListener(targetFiber, _instance2, stateNode)
          ), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(
            createDispatchListener(targetFiber, _instance2, stateNode)
          ));
          if (3 === targetFiber.tag) return listeners;
          targetFiber = targetFiber.return;
        }
        return [];
      }
      function getParent(inst) {
        if (null === inst) return null;
        do
          inst = inst.return;
        while (inst && 5 !== inst.tag && 27 !== inst.tag);
        return inst ? inst : null;
      }
      function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
        for (var registrationName = event._reactName, listeners = []; null !== target && target !== common; ) {
          var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
          _instance3 = _instance3.tag;
          if (null !== alternate && alternate === common) break;
          5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(
            createDispatchListener(target, stateNode, alternate)
          )) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(
            createDispatchListener(target, stateNode, alternate)
          )));
          target = target.return;
        }
        0 !== listeners.length && dispatchQueue.push({ event, listeners });
      }
      var NORMALIZE_NEWLINES_REGEX = /\r\n?/g;
      var NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
      function normalizeMarkupForTextOrAttribute(markup) {
        return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
      }
      function checkForUnmatchedText(serverText, clientText) {
        clientText = normalizeMarkupForTextOrAttribute(clientText);
        return normalizeMarkupForTextOrAttribute(serverText) === clientText ? true : false;
      }
      function setProp(domElement, tag, key, value, props, prevValue) {
        switch (key) {
          case "children":
            if ("string" === typeof value)
              "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
            else if ("number" === typeof value || "bigint" === typeof value)
              "body" !== tag && setTextContent(domElement, "" + value);
            else return;
            break;
          case "className":
            setValueForKnownAttribute(domElement, "class", value);
            break;
          case "tabIndex":
            setValueForKnownAttribute(domElement, "tabindex", value);
            break;
          case "dir":
          case "role":
          case "viewBox":
          case "width":
          case "height":
            setValueForKnownAttribute(domElement, key, value);
            break;
          case "style":
            setValueForStyles(domElement, value, prevValue);
            return;
          case "data":
            if ("object" !== tag) {
              setValueForKnownAttribute(domElement, "data", value);
              break;
            }
          case "src":
          case "href":
            if ("" === value && ("a" !== tag || "href" !== key)) {
              domElement.removeAttribute(key);
              break;
            }
            if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
              domElement.removeAttribute(key);
              break;
            }
            value = sanitizeURL(value);
            domElement.setAttribute(key, value);
            break;
          case "action":
          case "formAction":
            if ("function" === typeof value) {
              domElement.setAttribute(
                key,
                "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
              );
              break;
            } else
              "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(
                domElement,
                tag,
                "formEncType",
                props.formEncType,
                props,
                null
              ), setProp(
                domElement,
                tag,
                "formMethod",
                props.formMethod,
                props,
                null
              ), setProp(
                domElement,
                tag,
                "formTarget",
                props.formTarget,
                props,
                null
              )) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
            if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
              domElement.removeAttribute(key);
              break;
            }
            value = sanitizeURL(value);
            domElement.setAttribute(key, value);
            break;
          case "onClick":
            null != value && (domElement.onclick = noop$1);
            return;
          case "onScroll":
            null != value && listenToNonDelegatedEvent("scroll", domElement);
            return;
          case "onScrollEnd":
            null != value && listenToNonDelegatedEvent("scrollend", domElement);
            return;
          case "dangerouslySetInnerHTML":
            if (null != value) {
              if ("object" !== typeof value || !("__html" in value))
                throw Error(formatProdErrorMessage(61));
              key = value.__html;
              if (null != key) {
                if (null != props.children) throw Error(formatProdErrorMessage(60));
                (null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
              }
            }
            break;
          case "multiple":
            domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
            break;
          case "muted":
            domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
            break;
          case "suppressContentEditableWarning":
          case "suppressHydrationWarning":
          case "defaultValue":
          case "defaultChecked":
          case "innerHTML":
          case "ref":
            break;
          case "autoFocus":
            break;
          case "xlinkHref":
            if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
              domElement.removeAttribute("xlink:href");
              break;
            }
            key = sanitizeURL(value);
            domElement.setAttributeNS(
              "http://www.w3.org/1999/xlink",
              "xlink:href",
              key
            );
            break;
          case "contentEditable":
          case "spellCheck":
          case "draggable":
          case "value":
          case "autoReverse":
          case "externalResourcesRequired":
          case "focusable":
          case "preserveAlpha":
            null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
            break;
          case "inert":
          case "allowFullScreen":
          case "async":
          case "autoPlay":
          case "controls":
          case "credentialless":
          case "default":
          case "defer":
          case "disabled":
          case "disablePictureInPicture":
          case "disableRemotePlayback":
          case "formNoValidate":
          case "hidden":
          case "loop":
          case "noModule":
          case "noValidate":
          case "open":
          case "playsInline":
          case "readOnly":
          case "required":
          case "reversed":
          case "scoped":
          case "seamless":
          case "itemScope":
            value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
            break;
          case "capture":
          case "download":
            true === value ? domElement.setAttribute(key, "") : false !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
            break;
          case "cols":
          case "rows":
          case "size":
          case "span":
            null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
            break;
          case "rowSpan":
          case "start":
            null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
            break;
          case "popover":
            listenToNonDelegatedEvent("beforetoggle", domElement);
            listenToNonDelegatedEvent("toggle", domElement);
            setValueForAttribute(domElement, "popover", value);
            break;
          case "xlinkActuate":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:actuate",
              value
            );
            break;
          case "xlinkArcrole":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:arcrole",
              value
            );
            break;
          case "xlinkRole":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:role",
              value
            );
            break;
          case "xlinkShow":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:show",
              value
            );
            break;
          case "xlinkTitle":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:title",
              value
            );
            break;
          case "xlinkType":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:type",
              value
            );
            break;
          case "xmlBase":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/XML/1998/namespace",
              "xml:base",
              value
            );
            break;
          case "xmlLang":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/XML/1998/namespace",
              "xml:lang",
              value
            );
            break;
          case "xmlSpace":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/XML/1998/namespace",
              "xml:space",
              value
            );
            break;
          case "is":
            setValueForAttribute(domElement, "is", value);
            break;
          case "innerText":
          case "textContent":
            return;
          default:
            if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1])
              key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
            else return;
        }
        viewTransitionMutationContext = true;
      }
      function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
        switch (key) {
          case "style":
            setValueForStyles(domElement, value, prevValue);
            return;
          case "dangerouslySetInnerHTML":
            if (null != value) {
              if ("object" !== typeof value || !("__html" in value))
                throw Error(formatProdErrorMessage(61));
              key = value.__html;
              if (null != key) {
                if (null != props.children) throw Error(formatProdErrorMessage(60));
                (null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
              }
            }
            break;
          case "children":
            if ("string" === typeof value) setTextContent(domElement, value);
            else if ("number" === typeof value || "bigint" === typeof value)
              setTextContent(domElement, "" + value);
            else return;
            break;
          case "onScroll":
            null != value && listenToNonDelegatedEvent("scroll", domElement);
            return;
          case "onScrollEnd":
            null != value && listenToNonDelegatedEvent("scrollend", domElement);
            return;
          case "onClick":
            null != value && (domElement.onclick = noop$1);
            return;
          case "suppressContentEditableWarning":
          case "suppressHydrationWarning":
          case "innerHTML":
          case "ref":
            return;
          case "innerText":
          case "textContent":
            return;
          default:
            if (!registrationNameDependencies.hasOwnProperty(key))
              a: {
                if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
                  "function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
                  domElement.addEventListener(prevValue, value, props);
                  break a;
                }
                viewTransitionMutationContext = true;
                key in domElement ? domElement[key] = value : true === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
              }
            return;
        }
        viewTransitionMutationContext = true;
      }
      function setInitialProperties(domElement, tag, props) {
        switch (tag) {
          case "div":
          case "span":
          case "svg":
          case "path":
          case "a":
          case "g":
          case "p":
          case "li":
            break;
          case "img":
            listenToNonDelegatedEvent("error", domElement);
            listenToNonDelegatedEvent("load", domElement);
            var hasSrc = false, hasSrcSet = false, propKey;
            for (propKey in props)
              if (props.hasOwnProperty(propKey)) {
                var propValue = props[propKey];
                if (null != propValue)
                  switch (propKey) {
                    case "src":
                      hasSrc = true;
                      break;
                    case "srcSet":
                      hasSrcSet = true;
                      break;
                    case "children":
                    case "dangerouslySetInnerHTML":
                      throw Error(formatProdErrorMessage(137, tag));
                    default:
                      setProp(domElement, tag, propKey, propValue, props, null);
                  }
              }
            hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
            hasSrc && setProp(domElement, tag, "src", props.src, props, null);
            return;
          case "input":
            listenToNonDelegatedEvent("invalid", domElement);
            var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
            for (hasSrc in props)
              if (props.hasOwnProperty(hasSrc)) {
                var propValue$204 = props[hasSrc];
                if (null != propValue$204)
                  switch (hasSrc) {
                    case "name":
                      hasSrcSet = propValue$204;
                      break;
                    case "type":
                      propValue = propValue$204;
                      break;
                    case "checked":
                      checked = propValue$204;
                      break;
                    case "defaultChecked":
                      defaultChecked = propValue$204;
                      break;
                    case "value":
                      propKey = propValue$204;
                      break;
                    case "defaultValue":
                      defaultValue = propValue$204;
                      break;
                    case "children":
                    case "dangerouslySetInnerHTML":
                      if (null != propValue$204)
                        throw Error(formatProdErrorMessage(137, tag));
                      break;
                    default:
                      setProp(domElement, tag, hasSrc, propValue$204, props, null);
                  }
              }
            initInput(
              domElement,
              propKey,
              defaultValue,
              checked,
              defaultChecked,
              propValue,
              hasSrcSet,
              false
            );
            return;
          case "select":
            listenToNonDelegatedEvent("invalid", domElement);
            hasSrc = propValue = propKey = null;
            for (hasSrcSet in props)
              if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue))
                switch (hasSrcSet) {
                  case "value":
                    propKey = defaultValue;
                    break;
                  case "defaultValue":
                    propValue = defaultValue;
                    break;
                  case "multiple":
                    hasSrc = defaultValue;
                  default:
                    setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
                }
            tag = propKey;
            props = propValue;
            domElement.multiple = !!hasSrc;
            null != tag ? updateOptions(domElement, !!hasSrc, tag, false) : null != props && updateOptions(domElement, !!hasSrc, props, true);
            return;
          case "textarea":
            listenToNonDelegatedEvent("invalid", domElement);
            propKey = hasSrcSet = hasSrc = null;
            for (propValue in props)
              if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue))
                switch (propValue) {
                  case "value":
                    hasSrc = defaultValue;
                    break;
                  case "defaultValue":
                    hasSrcSet = defaultValue;
                    break;
                  case "children":
                    propKey = defaultValue;
                    break;
                  case "dangerouslySetInnerHTML":
                    if (null != defaultValue) throw Error(formatProdErrorMessage(91));
                    break;
                  default:
                    setProp(domElement, tag, propValue, defaultValue, props, null);
                }
            initTextarea(domElement, hasSrc, hasSrcSet, propKey);
            return;
          case "option":
            for (checked in props)
              if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc))
                switch (checked) {
                  case "selected":
                    domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
                    break;
                  default:
                    setProp(domElement, tag, checked, hasSrc, props, null);
                }
            return;
          case "dialog":
            listenToNonDelegatedEvent("beforetoggle", domElement);
            listenToNonDelegatedEvent("toggle", domElement);
            listenToNonDelegatedEvent("cancel", domElement);
            listenToNonDelegatedEvent("close", domElement);
            break;
          case "iframe":
          case "object":
            listenToNonDelegatedEvent("load", domElement);
            break;
          case "video":
          case "audio":
            for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++)
              listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
            break;
          case "image":
            listenToNonDelegatedEvent("error", domElement);
            listenToNonDelegatedEvent("load", domElement);
            break;
          case "details":
            listenToNonDelegatedEvent("toggle", domElement);
            break;
          case "embed":
          case "source":
          case "link":
            listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
          case "area":
          case "base":
          case "br":
          case "col":
          case "hr":
          case "keygen":
          case "meta":
          case "param":
          case "track":
          case "wbr":
          case "menuitem":
            for (defaultChecked in props)
              if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc))
                switch (defaultChecked) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(formatProdErrorMessage(137, tag));
                  default:
                    setProp(domElement, tag, defaultChecked, hasSrc, props, null);
                }
            return;
          default:
            if (isCustomElement(tag)) {
              for (propValue$204 in props)
                props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(
                  domElement,
                  tag,
                  propValue$204,
                  hasSrc,
                  props,
                  void 0
                ));
              return;
            }
        }
        for (defaultValue in props)
          props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
      }
      var emptyProps = {};
      function updateProperties(domElement, tag, lastProps, nextProps) {
        switch (tag) {
          case "div":
          case "span":
          case "svg":
          case "path":
          case "a":
          case "g":
          case "p":
          case "li":
            break;
          case "input":
            var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
            for (propKey in lastProps) {
              var lastProp = lastProps[propKey];
              if (lastProps.hasOwnProperty(propKey) && null != lastProp)
                switch (propKey) {
                  case "checked":
                    break;
                  case "value":
                    break;
                  case "defaultValue":
                    lastDefaultValue = lastProp;
                  default:
                    nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
                }
            }
            for (var propKey$221 in nextProps) {
              var propKey = nextProps[propKey$221];
              lastProp = lastProps[propKey$221];
              if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp))
                switch (propKey$221) {
                  case "type":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    type = propKey;
                    break;
                  case "name":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    name = propKey;
                    break;
                  case "checked":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    checked = propKey;
                    break;
                  case "defaultChecked":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    defaultChecked = propKey;
                    break;
                  case "value":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    value = propKey;
                    break;
                  case "defaultValue":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    defaultValue = propKey;
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    if (null != propKey)
                      throw Error(formatProdErrorMessage(137, tag));
                    break;
                  default:
                    propKey !== lastProp && setProp(
                      domElement,
                      tag,
                      propKey$221,
                      propKey,
                      nextProps,
                      lastProp
                    );
                }
            }
            updateInput(
              domElement,
              value,
              defaultValue,
              lastDefaultValue,
              checked,
              defaultChecked,
              type,
              name
            );
            return;
          case "select":
            propKey = value = defaultValue = propKey$221 = null;
            for (type in lastProps)
              if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue)
                switch (type) {
                  case "value":
                    break;
                  case "multiple":
                    propKey = lastDefaultValue;
                  default:
                    nextProps.hasOwnProperty(type) || setProp(
                      domElement,
                      tag,
                      type,
                      null,
                      nextProps,
                      lastDefaultValue
                    );
                }
            for (name in nextProps)
              if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue))
                switch (name) {
                  case "value":
                    type !== lastDefaultValue && (viewTransitionMutationContext = true);
                    propKey$221 = type;
                    break;
                  case "defaultValue":
                    type !== lastDefaultValue && (viewTransitionMutationContext = true);
                    defaultValue = type;
                    break;
                  case "multiple":
                    type !== lastDefaultValue && (viewTransitionMutationContext = true), value = type;
                  default:
                    type !== lastDefaultValue && setProp(
                      domElement,
                      tag,
                      name,
                      type,
                      nextProps,
                      lastDefaultValue
                    );
                }
            tag = defaultValue;
            lastProps = value;
            nextProps = propKey;
            null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, false) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, true) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", false));
            return;
          case "textarea":
            propKey = propKey$221 = null;
            for (defaultValue in lastProps)
              if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue))
                switch (defaultValue) {
                  case "value":
                    break;
                  case "children":
                    break;
                  default:
                    setProp(domElement, tag, defaultValue, null, nextProps, name);
                }
            for (value in nextProps)
              if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type))
                switch (value) {
                  case "value":
                    name !== type && (viewTransitionMutationContext = true);
                    propKey$221 = name;
                    break;
                  case "defaultValue":
                    name !== type && (viewTransitionMutationContext = true);
                    propKey = name;
                    break;
                  case "children":
                    break;
                  case "dangerouslySetInnerHTML":
                    if (null != name) throw Error(formatProdErrorMessage(91));
                    break;
                  default:
                    name !== type && setProp(domElement, tag, value, name, nextProps, type);
                }
            updateTextarea(domElement, propKey$221, propKey);
            return;
          case "option":
            for (var propKey$237 in lastProps)
              if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237))
                switch (propKey$237) {
                  case "selected":
                    domElement.selected = false;
                    break;
                  default:
                    setProp(
                      domElement,
                      tag,
                      propKey$237,
                      null,
                      nextProps,
                      propKey$221
                    );
                }
            for (lastDefaultValue in nextProps)
              if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey))
                switch (lastDefaultValue) {
                  case "selected":
                    propKey$221 !== propKey && (viewTransitionMutationContext = true);
                    domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
                    break;
                  default:
                    setProp(
                      domElement,
                      tag,
                      lastDefaultValue,
                      propKey$221,
                      nextProps,
                      propKey
                    );
                }
            return;
          case "img":
          case "link":
          case "area":
          case "base":
          case "br":
          case "col":
          case "embed":
          case "hr":
          case "keygen":
          case "meta":
          case "param":
          case "source":
          case "track":
          case "wbr":
          case "menuitem":
            for (var propKey$242 in lastProps)
              propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
            for (checked in nextProps)
              if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey))
                switch (checked) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    if (null != propKey$221)
                      throw Error(formatProdErrorMessage(137, tag));
                    break;
                  default:
                    setProp(
                      domElement,
                      tag,
                      checked,
                      propKey$221,
                      nextProps,
                      propKey
                    );
                }
            return;
          default:
            if (isCustomElement(tag)) {
              for (var propKey$247 in lastProps)
                propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(
                  domElement,
                  tag,
                  propKey$247,
                  void 0,
                  nextProps,
                  propKey$221
                );
              for (defaultChecked in nextProps)
                propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(
                  domElement,
                  tag,
                  defaultChecked,
                  propKey$221,
                  nextProps,
                  propKey
                );
              return;
            }
        }
        for (var propKey$252 in lastProps)
          propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
        for (lastProp in nextProps)
          propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
      }
      function isLikelyStaticResource(initiatorType) {
        switch (initiatorType) {
          case "css":
          case "script":
          case "font":
          case "img":
          case "image":
          case "input":
          case "link":
            return true;
          default:
            return false;
        }
      }
      function estimateBandwidth() {
        if ("function" === typeof performance.getEntriesByType) {
          for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
            var entry2 = resourceEntries[i], transferSize = entry2.transferSize, initiatorType = entry2.initiatorType, duration = entry2.duration;
            if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
              initiatorType = 0;
              duration = entry2.responseEnd;
              for (i += 1; i < resourceEntries.length; i++) {
                var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
                if (overlapStartTime > duration) break;
                var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
                overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
              }
              --i;
              bits += 8 * (transferSize + initiatorType) / (entry2.duration / 1e3);
              count++;
              if (10 < count) break;
            }
          }
          if (0 < count) return bits / count / 1e6;
        }
        return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
      }
      var eventsEnabled = null;
      var selectionInformation = null;
      function getOwnerDocumentFromRootContainer(rootContainerElement) {
        return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
      }
      function getOwnHostContext(namespaceURI) {
        switch (namespaceURI) {
          case "http://www.w3.org/2000/svg":
            return 1;
          case "http://www.w3.org/1998/Math/MathML":
            return 2;
          default:
            return 0;
        }
      }
      function getChildHostContextProd(parentNamespace, type) {
        if (0 === parentNamespace)
          switch (type) {
            case "svg":
              return 1;
            case "math":
              return 2;
            default:
              return 0;
          }
        return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
      }
      function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
        rootContainerInstance = getOwnerDocumentFromRootContainer(
          rootContainerInstance
        ).createElement(type);
        rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
        rootContainerInstance[internalPropsKey] = props;
        setInitialProperties(rootContainerInstance, type, props);
        markNodeAsHoistable(rootContainerInstance);
        return rootContainerInstance;
      }
      function shouldSetTextContent(type, props) {
        return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
      }
      var currentPopstateTransitionEvent = null;
      function shouldAttemptEagerTransition() {
        var event = window.event;
        if (event && "popstate" === event.type) {
          if (event === currentPopstateTransitionEvent) return false;
          currentPopstateTransitionEvent = event;
          return true;
        }
        currentPopstateTransitionEvent = null;
        return false;
      }
      var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0;
      var cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0;
      var localPromise = "function" === typeof Promise ? Promise : void 0;
      var localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout;
      var scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
        return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
      } : scheduleTimeout;
      function handleErrorInNextTick(error) {
        setTimeout(function() {
          throw error;
        });
      }
      function isSingletonScope(type) {
        return "head" === type;
      }
      function clearHydrationBoundary(parentInstance, hydrationInstance) {
        var node = hydrationInstance, depth = 0;
        do {
          var nextNode = node.nextSibling;
          parentInstance.removeChild(node);
          if (nextNode && 8 === nextNode.nodeType)
            if (node = nextNode.data, "/$" === node || "/&" === node) {
              if (0 === depth) {
                parentInstance.removeChild(nextNode);
                retryIfBlockedOn(hydrationInstance);
                return;
              }
              depth--;
            } else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node)
              depth++;
            else if ("html" === node)
              clearSingletonPreambleContribution(
                parentInstance.ownerDocument.documentElement
              );
            else if ("head" === node) {
              node = parentInstance.ownerDocument.head;
              clearSingletonPreambleContribution(node);
              for (var node$jscomp$0 = node.firstChild; node$jscomp$0; ) {
                var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
                node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
                node$jscomp$0 = nextNode$jscomp$0;
              }
            } else
              "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
          node = nextNode;
        } while (node);
        retryIfBlockedOn(hydrationInstance);
      }
      function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
        var node = suspenseInstance;
        suspenseInstance = 0;
        do {
          var nextNode = node.nextSibling;
          1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
          if (nextNode && 8 === nextNode.nodeType)
            if (node = nextNode.data, "/$" === node)
              if (0 === suspenseInstance) break;
              else suspenseInstance--;
            else
              "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
          node = nextNode;
        } while (node);
      }
      function applyViewTransitionName(instance, name, className) {
        name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
        instance.style.viewTransitionName = name;
        null != className && (instance.style.viewTransitionClass = className);
        className = getComputedStyle(instance);
        if ("inline" === className.display) {
          name = instance.getClientRects();
          if (1 === name.length) var JSCompiler_inline_result = 1;
          else
            for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
              var rect = name[i];
              0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
            }
          1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
        }
      }
      function restoreViewTransitionName(instance, props) {
        instance = instance.style;
        props = props.style;
        var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
        instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
        viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
        instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
        "inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
      }
      function createMeasurement(rect, computedStyle, element) {
        element = element.ownerDocument.defaultView;
        return {
          rect,
          abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
          clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
          view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
        };
      }
      function measureInstance(instance) {
        var rect = instance.getBoundingClientRect(), computedStyle = getComputedStyle(instance);
        return createMeasurement(rect, computedStyle, instance);
      }
      function measureClonedInstance(instance) {
        var measuredRect = instance.getBoundingClientRect();
        measuredRect = new DOMRect(
          measuredRect.x + 2e4,
          measuredRect.y + 2e4,
          measuredRect.width,
          measuredRect.height
        );
        var computedStyle = getComputedStyle(instance);
        return createMeasurement(measuredRect, computedStyle, instance);
      }
      function forceLayout(ownerDocument) {
        return ownerDocument.documentElement.clientHeight;
      }
      function waitForImageToLoad(resolve) {
        this.addEventListener("load", resolve);
        this.addEventListener("error", resolve);
      }
      function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
        var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
        try {
          var transition2 = ownerDocument.startViewTransition({
            update: function() {
              var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
              mutationCallback();
              var blockingPromises = [];
              "loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
              previousFontLoadingStatus = blockingPromises.length;
              if (null !== suspendedState)
                for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
                  var suspenseyImage = suspenseyImages[i];
                  if (!suspenseyImage.complete) {
                    var rect = suspenseyImage.getBoundingClientRect();
                    if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
                      imgBytes += estimateImageBytes(suspenseyImage);
                      if (imgBytes > estimatedBytesWithinLimit) {
                        blockingPromises.length = previousFontLoadingStatus;
                        break;
                      }
                      suspenseyImage = new Promise(
                        waitForImageToLoad.bind(suspenseyImage)
                      );
                      blockingPromises.push(suspenseyImage);
                    }
                  }
                }
              if (0 < blockingPromises.length)
                return ownerWindow = Promise.race([
                  Promise.all(blockingPromises),
                  new Promise(function(resolve) {
                    return setTimeout(resolve, 500);
                  })
                ]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
              layoutCallback();
              if (pendingNavigation)
                return pendingNavigation.finished.then(
                  afterMutationCallback,
                  afterMutationCallback
                );
              afterMutationCallback();
            },
            types: transitionTypes
          });
          ownerDocument.__reactViewTransition = transition2;
          var viewTransitionAnimations = [];
          transition2.ready.then(
            function() {
              for (var animations = ownerDocument.documentElement.getAnimations({
                subtree: true
              }), i = 0; i < animations.length; i++) {
                var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
                if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
                  viewTransitionAnimations.push(animation);
                  animation = effect.getKeyframes();
                  for (var height = pseudoElement = void 0, unchangedDimensions = true, j = 0; j < animation.length; j++) {
                    var keyframe = animation[j], w = keyframe.width;
                    if (void 0 === pseudoElement) pseudoElement = w;
                    else if (pseudoElement !== w) {
                      unchangedDimensions = false;
                      break;
                    }
                    w = keyframe.height;
                    if (void 0 === height) height = w;
                    else if (height !== w) {
                      unchangedDimensions = false;
                      break;
                    }
                    delete keyframe.width;
                    delete keyframe.height;
                    "none" === keyframe.transform && delete keyframe.transform;
                  }
                  unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(
                    effect.target,
                    effect.pseudoElement
                  ), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
                }
              }
              spawnedWorkCallback();
            },
            function(error) {
              ownerDocument.__reactViewTransition === transition2 && (ownerDocument.__reactViewTransition = null);
              try {
                if ("object" === typeof error && null !== error)
                  switch (error.name) {
                    case "InvalidStateError":
                      if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message)
                        error = null;
                  }
                null !== error && errorCallback(error);
              } finally {
                mutationCallback(), layoutCallback(), spawnedWorkCallback();
              }
            }
          );
          transition2.finished.finally(function() {
            for (var i = 0; i < viewTransitionAnimations.length; i++)
              viewTransitionAnimations[i].cancel();
            ownerDocument.__reactViewTransition === transition2 && (ownerDocument.__reactViewTransition = null);
            passiveCallback();
          });
          return transition2;
        } catch (x) {
          return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
        }
      }
      function ViewTransitionPseudoElement(pseudo, name) {
        this._scope = document.documentElement;
        this._selector = "::view-transition-" + pseudo + "(" + name + ")";
      }
      ViewTransitionPseudoElement.prototype.animate = function(keyframes, options2) {
        options2 = "number" === typeof options2 ? { duration: options2 } : assign({}, options2);
        options2.pseudoElement = this._selector;
        return this._scope.animate(keyframes, options2);
      };
      ViewTransitionPseudoElement.prototype.getAnimations = function() {
        for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: true }), result = [], i = 0; i < animations.length; i++) {
          var effect = animations[i].effect;
          null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
        }
        return result;
      };
      ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
        return getComputedStyle(this._scope, this._selector);
      };
      function createViewTransitionInstance(name) {
        return {
          name,
          group: new ViewTransitionPseudoElement("group", name),
          imagePair: new ViewTransitionPseudoElement("image-pair", name),
          old: new ViewTransitionPseudoElement("old", name),
          new: new ViewTransitionPseudoElement("new", name)
        };
      }
      function FragmentInstance(fragmentFiber) {
        this._fragmentFiber = fragmentFiber;
        this._observers = this._eventListeners = null;
      }
      FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
        var signal = null, cleanup = null;
        if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted))
          return;
        null === this._eventListeners && (this._eventListeners = []);
        var listeners = this._eventListeners;
        if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
          var fragmentInstance = this, attachedListener = listener;
          null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && true === optionsOrUseCapture.once && (attachedListener = function(event) {
            fragmentInstance.removeEventListener(
              type,
              listener,
              optionsOrUseCapture
            );
            "function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
          });
          null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(
            fragmentInstance,
            type,
            listener,
            optionsOrUseCapture
          ), signal.addEventListener("abort", cleanup, { once: true }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
          signal = getAttachOptions(optionsOrUseCapture);
          listeners.push({
            type,
            listener,
            optionsOrUseCapture,
            attachedListener,
            cleanup
          });
          traverseVisibleInstancesAndTextInstances(
            this._fragmentFiber.child,
            false,
            addEventListenerToChild,
            type,
            attachedListener,
            signal
          );
        }
        this._eventListeners = listeners;
      };
      function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
        getInstanceFromHostFiber(child).addEventListener(
          type,
          listener,
          optionsOrUseCapture
        );
        return false;
      }
      FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
        var listeners = this._eventListeners;
        if (null !== listeners && (listener = indexOfEventListener(
          listeners,
          type,
          listener,
          optionsOrUseCapture
        ), -1 !== listener)) {
          var _listeners$index = listeners[listener];
          optionsOrUseCapture = _listeners$index.attachedListener;
          var cleanup = _listeners$index.cleanup;
          _listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
          traverseVisibleInstancesAndTextInstances(
            this._fragmentFiber.child,
            false,
            removeEventListenerFromChild,
            type,
            optionsOrUseCapture,
            _listeners$index
          );
          listeners.splice(listener, 1);
          null !== cleanup && cleanup();
        }
      };
      function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
        getInstanceFromHostFiber(child).removeEventListener(
          type,
          listener,
          optionsOrUseCapture
        );
        return false;
      }
      function getAttachOptions(opts) {
        return null != opts && "boolean" !== typeof opts && (true === opts.once || opts.signal instanceof AbortSignal) ? { capture: opts.capture, passive: opts.passive } : opts;
      }
      function normalizeListenerOptions(opts) {
        return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
      }
      function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
        if (0 === eventListeners.length) return -1;
        optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
        for (var i = 0; i < eventListeners.length; i++) {
          var item = eventListeners[i];
          if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture)
            return i;
        }
        return -1;
      }
      FragmentInstance.prototype.dispatchEvent = function(event) {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        if (null === parentHostFiber) return true;
        parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
        var eventListeners = this._eventListeners;
        if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
          var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
          if (eventListeners)
            for (var i = 0; i < eventListeners.length; i++) {
              var _eventListeners$i = eventListeners[i];
              temp.addEventListener(
                _eventListeners$i.type,
                _eventListeners$i.attachedListener,
                getAttachOptions(_eventListeners$i.optionsOrUseCapture)
              );
            }
          parentHostFiber.appendChild(temp);
          event = temp.dispatchEvent(event);
          if (eventListeners)
            for (i = 0; i < eventListeners.length; i++)
              _eventListeners$i = eventListeners[i], temp.removeEventListener(
                _eventListeners$i.type,
                _eventListeners$i.attachedListener,
                getAttachOptions(_eventListeners$i.optionsOrUseCapture)
              );
          parentHostFiber.removeChild(temp);
          return event;
        }
        return parentHostFiber.dispatchEvent(event);
      };
      FragmentInstance.prototype.focus = function(focusOptions) {
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          true,
          setFocusOnFiberIfFocusable,
          focusOptions,
          void 0,
          void 0
        );
      };
      function setFocusOnFiberIfFocusable(fiber, focusOptions) {
        if (6 === fiber.tag) return false;
        fiber = getInstanceFromHostFiber(fiber);
        return setFocusIfFocusable(fiber, focusOptions);
      }
      FragmentInstance.prototype.focusLast = function(focusOptions) {
        var children = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          true,
          collectChildren,
          children,
          void 0,
          void 0
        );
        for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--) ;
      };
      function collectChildren(child, collection) {
        collection.push(child);
        return false;
      }
      FragmentInstance.prototype.blur = function() {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          blurActiveElementWithinFragment,
          parentHostFiber,
          void 0,
          void 0
        ));
      };
      function blurActiveElementWithinFragment(child, activeElement2) {
        if (6 === child.tag) return false;
        child = getInstanceFromHostFiber(child);
        return child === activeElement2 || child.contains(activeElement2) ? (activeElement2.blur(), true) : false;
      }
      FragmentInstance.prototype.observeUsing = function(observer) {
        null === this._observers && (this._observers = /* @__PURE__ */ new Set());
        this._observers.add(observer);
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          observeChild,
          observer,
          void 0,
          void 0
        );
      };
      function observeChild(child, observer) {
        if (6 === child.tag) return false;
        child = getInstanceFromHostFiber(child);
        observer.observe(child);
        return false;
      }
      FragmentInstance.prototype.unobserveUsing = function(observer) {
        var observers = this._observers;
        if (null !== observers && observers.has(observer)) {
          observers.delete(observer);
          traverseVisibleInstancesAndTextInstances(
            this._fragmentFiber.child,
            false,
            unobserveChild,
            observer,
            void 0,
            void 0
          );
          for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
            var pending = pendingIntersectionUnobserves[i];
            pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
          }
          pendingIntersectionUnobserves.length = observers;
        }
      };
      function unobserveChild(child, observer) {
        if (6 === child.tag) return false;
        child = getInstanceFromHostFiber(child);
        observer.unobserve(child);
        return false;
      }
      var pendingIntersectionUnobserves = [];
      var intersectionUnobserveScheduled = false;
      function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
        pendingIntersectionUnobserves.push({
          fragmentInstance,
          observer,
          instance
        });
        intersectionUnobserveScheduled || (intersectionUnobserveScheduled = true, requestPostPaintCallback(function() {
          intersectionUnobserveScheduled = false;
          var pending = pendingIntersectionUnobserves;
          pendingIntersectionUnobserves = [];
          for (var i = 0; i < pending.length; i++) {
            var item = pending[i];
            item.observer.unobserve(item.instance);
          }
        }));
      }
      FragmentInstance.prototype.getClientRects = function() {
        var rects = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          collectClientRects,
          rects,
          void 0,
          void 0
        );
        return rects;
      };
      function collectClientRects(child, rects) {
        if (6 === child.tag) {
          child = child.stateNode;
          var range = child.ownerDocument.createRange();
          range.selectNodeContents(child);
          rects.push.apply(rects, range.getClientRects());
        } else
          child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
        return false;
      }
      FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
      };
      FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
        var children = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          collectChildren,
          children,
          void 0,
          void 0
        );
        var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
        if (0 === children.length) {
          children = parentHostInstance;
          if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
            a: {
              for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber; ) {
                if (4 === parentHostFiber.tag) {
                  parentHostFiber = parentHostFiber.stateNode.containerInfo;
                  break a;
                }
                if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag)
                  break;
                parentHostFiber = parentHostFiber.return;
              }
              parentHostFiber = null;
            }
            null != parentHostFiber && (children = parentHostFiber);
          }
          parentHostFiber = this._fragmentFiber;
          var result = parentHostInstance = children.compareDocumentPosition(otherNode);
          children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(
            otherNode
          ), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
          return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
        }
        parentHostFiber = getInstanceFromHostFiber(children[0]);
        result = getInstanceFromHostFiber(children[children.length - 1]);
        var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
        if (null == parentHostInstanceFromDOM)
          return Node.DOCUMENT_POSITION_DISCONNECTED;
        parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
        parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
        var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
        lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
        parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
        return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(
          parentHostFiber,
          this._fragmentFiber,
          children[0],
          children[children.length - 1],
          otherNode
        ) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
      };
      function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
        var otherFiber = getClosestInstanceFromNode(otherNode);
        if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
          if (precedingBoundaryFiber = !!otherFiber)
            a: {
              for (; null !== otherFiber; ) {
                if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
                  precedingBoundaryFiber = true;
                  break a;
                }
                otherFiber = otherFiber.return;
              }
              precedingBoundaryFiber = false;
            }
          return precedingBoundaryFiber;
        }
        if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
          if (null === otherFiber)
            return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
          a: {
            otherFiber = fragmentFiber;
            for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber; ) {
              if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
                otherFiber = true;
                break a;
              }
              otherFiber = otherFiber.return;
            }
            otherFiber = false;
          }
          return otherFiber;
        }
        return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(
          precedingBoundaryFiber,
          otherFiber,
          getParentForFragmentAncestors
        ), null === fragmentFiber ? fragmentFiber = false : (traverseVisibleInstancesAndTextInstances(
          fragmentFiber,
          true,
          isFiberPrecedingCheck,
          otherFiber,
          precedingBoundaryFiber
        ), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(
          followingBoundaryFiber,
          otherFiber,
          getParentForFragmentAncestors
        ), null === fragmentFiber ? fragmentFiber = false : (traverseVisibleInstancesAndTextInstances(
          fragmentFiber,
          true,
          isFiberFollowingCheck,
          otherFiber,
          followingBoundaryFiber
        ), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : false;
      }
      function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
        var range = textNode.ownerDocument.createRange();
        range.selectNodeContents(textNode);
        textNode = range.getBoundingClientRect();
        window.scrollTo(
          window.scrollX + textNode.left,
          resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight
        );
      }
      FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
        if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
        var children = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          collectChildren,
          children,
          void 0,
          void 0
        );
        var resolvedAlignToTop = false !== alignToTop;
        if (0 === children.length) {
          var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(
            this._fragmentFiber
          );
          hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
          if (null === hostSiblings) return;
          if (6 === hostSiblings.tag) {
            alignToTop = getInstanceFromHostFiber(hostSiblings);
            scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
            return;
          }
          hostSiblings = getInstanceFromHostFiber(hostSiblings);
          if (9 !== hostSiblings.nodeType) {
            if (11 === hostSiblings.nodeType) {
              resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
              null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
              return;
            }
            hostSiblings.scrollIntoView(alignToTop);
          }
        }
        for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length); ) {
          var child = children[hostSiblings];
          6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
          hostSiblings += resolvedAlignToTop ? -1 : 1;
        }
      };
      function addFragmentHandleToFiber(child, fragmentInstance) {
        child = getInstanceFromHostFiber(child);
        addFragmentHandleToInstance(child, fragmentInstance);
        return false;
      }
      function addFragmentHandleToInstance(instance, fragmentInstance) {
        null == instance.reactFragments && (instance.reactFragments = /* @__PURE__ */ new Set());
        instance.reactFragments.add(fragmentInstance);
      }
      function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
        var eventListeners = fragmentInstance._eventListeners;
        if (null !== eventListeners)
          for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
            var _eventListeners$i3 = eventListeners[i$jscomp$0];
            childInstance.addEventListener(
              _eventListeners$i3.type,
              _eventListeners$i3.attachedListener,
              getAttachOptions(_eventListeners$i3.optionsOrUseCapture)
            );
          }
        3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
          for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
            var pending = pendingIntersectionUnobserves[i];
            if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance)
              pendingIntersectionUnobserves[writeIdx++] = pending;
          }
          pendingIntersectionUnobserves.length = writeIdx;
          observer.observe(childInstance);
        }), addFragmentHandleToInstance(childInstance, fragmentInstance));
      }
      function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
        var eventListeners = fragmentInstance._eventListeners;
        if (null !== eventListeners)
          for (var i = 0; i < eventListeners.length; i++) {
            var _eventListeners$i4 = eventListeners[i];
            childInstance.removeEventListener(
              _eventListeners$i4.type,
              _eventListeners$i4.attachedListener,
              getAttachOptions(_eventListeners$i4.optionsOrUseCapture)
            );
          }
        3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
          "string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(
            fragmentInstance,
            observer,
            childInstance
          ) : observer.unobserve(childInstance);
        }), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
      }
      function clearContainerSparingly(container) {
        var nextNode = container.firstChild;
        nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
        for (; nextNode; ) {
          var node = nextNode;
          nextNode = nextNode.nextSibling;
          switch (node.nodeName) {
            case "HTML":
            case "HEAD":
            case "BODY":
              clearContainerSparingly(node);
              detachDeletedInstance(node);
              continue;
            case "SCRIPT":
            case "STYLE":
              continue;
            case "LINK":
              if ("stylesheet" === node.rel.toLowerCase()) continue;
          }
          container.removeChild(node);
        }
      }
      function canHydrateInstance(instance, type, props, inRootOrSingleton) {
        for (; 1 === instance.nodeType; ) {
          var anyProps = props;
          if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
            if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type))
              break;
          } else if (!inRootOrSingleton)
            if ("input" === type && "hidden" === instance.type) {
              var name = null == anyProps.name ? null : "" + anyProps.name;
              if ("hidden" === anyProps.type && instance.getAttribute("name") === name)
                return instance;
            } else return instance;
          else if (!instance[internalHoistableMarker])
            switch (type) {
              case "meta":
                if (!instance.hasAttribute("itemprop")) break;
                return instance;
              case "link":
                name = instance.getAttribute("rel");
                if ("stylesheet" === name && instance.hasAttribute("data-precedence"))
                  break;
                else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title))
                  break;
                return instance;
              case "style":
                if (instance.hasAttribute("data-precedence")) break;
                return instance;
              case "script":
                name = instance.getAttribute("src");
                if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop"))
                  break;
                return instance;
              default:
                return instance;
            }
          instance = getNextHydratable(instance.nextSibling);
          if (null === instance) break;
        }
        return null;
      }
      function canHydrateTextInstance(instance, text, inRootOrSingleton) {
        if ("" === text) return null;
        for (; 3 !== instance.nodeType; ) {
          if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
            return null;
          instance = getNextHydratable(instance.nextSibling);
          if (null === instance) return null;
        }
        return instance;
      }
      function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
        for (; 8 !== instance.nodeType; ) {
          if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
            return null;
          instance = getNextHydratable(instance.nextSibling);
          if (null === instance) return null;
        }
        return instance;
      }
      function isSuspenseInstancePending(instance) {
        return "$?" === instance.data || "$~" === instance.data;
      }
      function isSuspenseInstanceFallback(instance) {
        return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
      }
      function registerSuspenseInstanceRetry(instance, callback) {
        var ownerDocument = instance.ownerDocument;
        if ("$~" === instance.data) instance._reactRetry = callback;
        else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState)
          callback();
        else {
          var listener = function() {
            callback();
            ownerDocument.removeEventListener("DOMContentLoaded", listener);
          };
          ownerDocument.addEventListener("DOMContentLoaded", listener);
          instance._reactRetry = listener;
        }
      }
      function getNextHydratable(node) {
        for (; null != node; node = node.nextSibling) {
          var nodeType = node.nodeType;
          if (1 === nodeType || 3 === nodeType) break;
          if (8 === nodeType) {
            nodeType = node.data;
            if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType)
              break;
            if ("/$" === nodeType || "/&" === nodeType) return null;
          }
        }
        return node;
      }
      var previousHydratableOnEnteringScopedSingleton = null;
      function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
        hydrationInstance = hydrationInstance.nextSibling;
        for (var depth = 0; hydrationInstance; ) {
          if (8 === hydrationInstance.nodeType) {
            var data = hydrationInstance.data;
            if ("/$" === data || "/&" === data) {
              if (0 === depth)
                return getNextHydratable(hydrationInstance.nextSibling);
              depth--;
            } else
              "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
          }
          hydrationInstance = hydrationInstance.nextSibling;
        }
        return null;
      }
      function getParentHydrationBoundary(targetInstance) {
        targetInstance = targetInstance.previousSibling;
        for (var depth = 0; targetInstance; ) {
          if (8 === targetInstance.nodeType) {
            var data = targetInstance.data;
            if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
              if (0 === depth) return targetInstance;
              depth--;
            } else "/$" !== data && "/&" !== data || depth++;
          }
          targetInstance = targetInstance.previousSibling;
        }
        return null;
      }
      function setFocusIfFocusable(node, focusOptions) {
        function handleFocus() {
          didFocus = true;
        }
        if (node.ownerDocument.activeElement === node) return true;
        var didFocus = false;
        try {
          node.ownerDocument.addEventListener("focus", handleFocus, true), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
        } finally {
          node.ownerDocument.removeEventListener("focus", handleFocus, true);
        }
        return didFocus;
      }
      function requestPostPaintCallback(callback) {
        localRequestAnimationFrame(function() {
          localRequestAnimationFrame(function(time) {
            return callback(time);
          });
        });
      }
      function resolveSingletonInstance(type, props, rootContainerInstance) {
        props = getOwnerDocumentFromRootContainer(rootContainerInstance);
        switch (type) {
          case "html":
            type = props.documentElement;
            if (!type) throw Error(formatProdErrorMessage(452));
            return type;
          case "head":
            type = props.head;
            if (!type) throw Error(formatProdErrorMessage(453));
            return type;
          case "body":
            type = props.body;
            if (!type) throw Error(formatProdErrorMessage(454));
            return type;
          default:
            throw Error(formatProdErrorMessage(451));
        }
      }
      function releaseSingletonInstance(instance, type, props) {
        for (var propKey in props) {
          var propValue = props[propKey];
          props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
        }
        null != props.dangerouslySetInnerHTML && (instance.textContent = "");
        instance.onclick === noop$1 && (instance.onclick = null);
        detachDeletedInstance(instance);
      }
      function clearSingletonPreambleContribution(instance) {
        for (var attributes = instance.attributes; attributes.length; )
          instance.removeAttributeNode(attributes[0]);
        detachDeletedInstance(instance);
      }
      var preloadPropsMap = /* @__PURE__ */ new Map();
      var preconnectsSet = /* @__PURE__ */ new Set();
      function getHoistableRoot(container) {
        if ("function" === typeof container.getRootNode) {
          var rootNode = container.getRootNode();
          if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
        }
        return 9 === container.nodeType ? container : container.ownerDocument;
      }
      var previousDispatcher = ReactDOMSharedInternals.d;
      ReactDOMSharedInternals.d = {
        f: flushSyncWork,
        r: requestFormReset,
        D: prefetchDNS,
        C: preconnect,
        L: preload,
        m: preloadModule,
        X: preinitScript,
        S: preinitStyle,
        M: preinitModuleScript
      };
      function flushSyncWork() {
        var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
        return previousWasRendering || wasRendering;
      }
      function requestFormReset(form) {
        var formInst = getInstanceFromNode(form);
        null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
      }
      var globalDocument = "undefined" === typeof document ? null : document;
      function preconnectAs(rel, href, crossOrigin) {
        var ownerDocument = globalDocument;
        if (ownerDocument && "string" === typeof href && href) {
          var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
          limitedEscapedHref = 'link[rel="' + rel + '"][href="' + limitedEscapedHref + '"]';
          "string" === typeof crossOrigin && (limitedEscapedHref += '[crossorigin="' + crossOrigin + '"]');
          preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = { rel, crossOrigin, href }, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
        }
      }
      function prefetchDNS(href) {
        previousDispatcher.D(href);
        preconnectAs("dns-prefetch", href, null);
      }
      function preconnect(href, crossOrigin) {
        previousDispatcher.C(href, crossOrigin);
        preconnectAs("preconnect", href, crossOrigin);
      }
      function preload(href, as, options2) {
        previousDispatcher.L(href, as, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && href && as) {
          var preloadSelector = 'link[rel="preload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"]';
          "image" === as ? options2 && options2.imageSrcSet ? (preloadSelector += '[imagesrcset="' + escapeSelectorAttributeValueInsideDoubleQuotes(
            options2.imageSrcSet
          ) + '"]', "string" === typeof options2.imageSizes && (preloadSelector += '[imagesizes="' + escapeSelectorAttributeValueInsideDoubleQuotes(
            options2.imageSizes
          ) + '"]')) : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]' : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]';
          var key = preloadSelector;
          switch (as) {
            case "style":
              key = getStyleKey(href);
              break;
            case "script":
              key = getScriptKey(href);
          }
          if (!(preloadPropsMap.has(key) || (href = assign(
            {
              rel: "preload",
              href: "image" === as && options2 && options2.imageSrcSet ? void 0 : href,
              as
            },
            options2
          ), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
            var instance = ownerDocument.createElement("link");
            setInitialProperties(instance, "link", href);
            "style" === as && (instance[internalLoadPendingKey] = true, instance.onload = instance.onerror = function() {
              clearPendingLoadOnNode(instance);
            });
            markNodeAsHoistable(instance);
            ownerDocument.head.appendChild(instance);
          }
        }
      }
      function preloadModule(href, options2) {
        previousDispatcher.m(href, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && href) {
          var as = options2 && "string" === typeof options2.as ? options2.as : "script", preloadSelector = 'link[rel="modulepreload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"][href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]', key = preloadSelector;
          switch (as) {
            case "audioworklet":
            case "paintworklet":
            case "serviceworker":
            case "sharedworker":
            case "worker":
            case "script":
              key = getScriptKey(href);
          }
          if (!preloadPropsMap.has(key) && (href = assign({ rel: "modulepreload", href }, options2), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
            switch (as) {
              case "audioworklet":
              case "paintworklet":
              case "serviceworker":
              case "sharedworker":
              case "worker":
              case "script":
                if (ownerDocument.querySelector(getScriptSelectorFromKey(key)))
                  return;
            }
            as = ownerDocument.createElement("link");
            setInitialProperties(as, "link", href);
            markNodeAsHoistable(as);
            ownerDocument.head.appendChild(as);
          }
        }
      }
      function preinitStyle(href, precedence, options2) {
        previousDispatcher.S(href, precedence, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && href) {
          var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
          precedence = precedence || "default";
          var resource = styles.get(key);
          if (!resource) {
            var state = { loading: 0, preload: null };
            if (resource = ownerDocument.querySelector(
              getStylesheetSelectorFromKey(key)
            ))
              state.loading = 5;
            else {
              href = assign(
                { rel: "stylesheet", href, "data-precedence": precedence },
                options2
              );
              (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options2);
              var link = resource = ownerDocument.createElement("link");
              markNodeAsHoistable(link);
              setInitialProperties(link, "link", href);
              link._p = new Promise(function(resolve, reject) {
                link.onload = resolve;
                link.onerror = reject;
              });
              link.addEventListener("load", function() {
                state.loading |= 1;
              });
              link.addEventListener("error", function() {
                state.loading |= 2;
              });
              state.loading |= 4;
              insertStylesheet(resource, precedence, ownerDocument);
            }
            resource = {
              type: "stylesheet",
              instance: resource,
              count: 1,
              state
            };
            styles.set(key, resource);
          }
        }
      }
      function preinitScript(src, options2) {
        previousDispatcher.X(src, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && src) {
          var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
          resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
            type: "script",
            instance: resource,
            count: 1,
            state: null
          }, scripts.set(key, resource));
        }
      }
      function preinitModuleScript(src, options2) {
        previousDispatcher.M(src, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && src) {
          var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
          resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true, type: "module" }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
            type: "script",
            instance: resource,
            count: 1,
            state: null
          }, scripts.set(key, resource));
        }
      }
      function getResource(type, currentProps, pendingProps, currentResource) {
        var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
        if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
        switch (type) {
          case "meta":
          case "title":
            return null;
          case "style":
            return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
              type: "style",
              instance: null,
              count: 0,
              state: null
            }, currentProps.set(pendingProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
          case "link":
            if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
              type = getStyleKey(pendingProps.href);
              var styles$268 = getResourcesFromRoot(
                JSCompiler_inline_result
              ).hoistableStyles, resource$269 = styles$268.get(type);
              resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
                type: "stylesheet",
                instance: null,
                count: 0,
                state: { loading: 0, preload: null }
              }, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(
                getStylesheetSelectorFromKey(type)
              )) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
                rel: "preload",
                as: "style",
                href: pendingProps.href,
                crossOrigin: pendingProps.crossOrigin,
                integrity: pendingProps.integrity,
                media: pendingProps.media,
                hrefLang: pendingProps.hrefLang,
                referrerPolicy: pendingProps.referrerPolicy
              }, preloadPropsMap.set(type, styles$268)), preloadStylesheet(
                JSCompiler_inline_result,
                type,
                styles$268,
                resource$269.state
              )));
              if (currentProps && null === currentResource)
                throw Error(formatProdErrorMessage(528, ""));
              return resource$269;
            }
            if (currentProps && null !== currentResource)
              throw Error(formatProdErrorMessage(529, ""));
            return null;
          case "script":
            return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
              type: "script",
              instance: null,
              count: 0,
              state: null
            }, currentProps.set(pendingProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
          default:
            throw Error(formatProdErrorMessage(444, type));
        }
      }
      function getStyleKey(href) {
        return 'href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"';
      }
      function getStylesheetSelectorFromKey(key) {
        return 'link[rel="stylesheet"][' + key + "]";
      }
      function stylesheetPropsFromRawProps(rawProps) {
        return assign({}, rawProps, {
          "data-precedence": rawProps.precedence,
          precedence: null
        });
      }
      function preloadStylesheet(ownerDocument, key, preloadProps, state) {
        if (key = ownerDocument.querySelector(
          'link[rel="preload"][as="style"][' + key + "]"
        )) {
          if (true !== key[internalLoadPendingKey]) {
            state.loading = 1;
            return;
          }
        } else
          key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = true, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
        state.preload = key;
        key.addEventListener("load", function() {
          return state.loading |= 1;
        });
        key.addEventListener("error", function() {
          return state.loading |= 2;
        });
      }
      function getScriptKey(src) {
        return '[src="' + escapeSelectorAttributeValueInsideDoubleQuotes(src) + '"]';
      }
      function getScriptSelectorFromKey(key) {
        return "script[async]" + key;
      }
      function acquireResource(hoistableRoot, resource, props) {
        resource.count++;
        if (null === resource.instance)
          switch (resource.type) {
            case "style":
              var instance = hoistableRoot.querySelector(
                'style[data-href~="' + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + '"]'
              );
              if (instance)
                return resource.instance = instance, markNodeAsHoistable(instance), instance;
              var styleProps = assign({}, props, {
                "data-href": props.href,
                "data-precedence": props.precedence,
                href: null,
                precedence: null
              });
              instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement(
                "style"
              );
              markNodeAsHoistable(instance);
              setInitialProperties(instance, "style", styleProps);
              insertStylesheet(instance, props.precedence, hoistableRoot);
              return resource.instance = instance;
            case "stylesheet":
              styleProps = getStyleKey(props.href);
              var instance$274 = hoistableRoot.querySelector(
                getStylesheetSelectorFromKey(styleProps)
              );
              if (instance$274)
                return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
              instance = stylesheetPropsFromRawProps(props);
              (styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
              instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
              markNodeAsHoistable(instance$274);
              var linkInstance = instance$274;
              linkInstance._p = new Promise(function(resolve, reject) {
                linkInstance.onload = resolve;
                linkInstance.onerror = reject;
              });
              setInitialProperties(instance$274, "link", instance);
              resource.state.loading |= 4;
              insertStylesheet(instance$274, props.precedence, hoistableRoot);
              return resource.instance = instance$274;
            case "script":
              instance$274 = getScriptKey(props.src);
              if (styleProps = hoistableRoot.querySelector(
                getScriptSelectorFromKey(instance$274)
              ))
                return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
              instance = props;
              if (styleProps = preloadPropsMap.get(instance$274))
                instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
              hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
              styleProps = hoistableRoot.createElement("script");
              markNodeAsHoistable(styleProps);
              setInitialProperties(styleProps, "link", instance);
              hoistableRoot.head.appendChild(styleProps);
              return resource.instance = styleProps;
            case "void":
              return null;
            default:
              throw Error(formatProdErrorMessage(443, resource.type));
          }
        else
          "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
        return resource.instance;
      }
      function insertStylesheet(instance, precedence, root2) {
        for (var nodes = root2.querySelectorAll(
          'link[rel="stylesheet"][data-precedence],style[data-precedence]'
        ), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
          var node = nodes[i];
          if (node.dataset.precedence === precedence) prior = node;
          else if (prior !== last) break;
        }
        prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root2.nodeType ? root2.head : root2, precedence.insertBefore(instance, precedence.firstChild));
      }
      function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
        null == stylesheetProps.crossOrigin && (stylesheetProps.crossOrigin = preloadProps.crossOrigin);
        null == stylesheetProps.referrerPolicy && (stylesheetProps.referrerPolicy = preloadProps.referrerPolicy);
        null == stylesheetProps.title && (stylesheetProps.title = preloadProps.title);
      }
      function adoptPreloadPropsForScript(scriptProps, preloadProps) {
        null == scriptProps.crossOrigin && (scriptProps.crossOrigin = preloadProps.crossOrigin);
        null == scriptProps.referrerPolicy && (scriptProps.referrerPolicy = preloadProps.referrerPolicy);
        null == scriptProps.integrity && (scriptProps.integrity = preloadProps.integrity);
      }
      var tagCaches = null;
      function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
        if (null === tagCaches) {
          var cache = /* @__PURE__ */ new Map();
          var caches = tagCaches = /* @__PURE__ */ new Map();
          caches.set(ownerDocument, cache);
        } else
          caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
        if (cache.has(type)) return cache;
        cache.set(type, null);
        ownerDocument = ownerDocument.getElementsByTagName(type);
        for (caches = 0; caches < ownerDocument.length; caches++) {
          var node = ownerDocument[caches];
          if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
            var nodeKey = node.getAttribute(keyAttribute) || "";
            nodeKey = type + nodeKey;
            var existing = cache.get(nodeKey);
            existing ? existing.push(node) : cache.set(nodeKey, [node]);
          }
        }
        return cache;
      }
      function mountHoistable(hoistableRoot, type, instance) {
        hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
        hoistableRoot.head.insertBefore(
          instance,
          "title" === type ? hoistableRoot.querySelector("head > title") : null
        );
      }
      function isHostHoistableType(type, props, hostContext) {
        if (1 === hostContext || null != props.itemProp) return false;
        switch (type) {
          case "meta":
          case "title":
            return true;
          case "style":
            if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href)
              break;
            return true;
          case "link":
            if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError)
              break;
            switch (props.rel) {
              case "stylesheet":
                return type = props.disabled, "string" === typeof props.precedence && null == type;
              default:
                return true;
            }
          case "script":
            if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src)
              return true;
        }
        return false;
      }
      function maySuspendCommit(type, props) {
        return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
      }
      function preloadResource(resource) {
        return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? false : true;
      }
      function estimateImageBytes(instance) {
        return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * 0.25;
      }
      function suspendInstance(state, instance) {
        "function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
      }
      function suspendResource(state, hoistableRoot, resource, props) {
        if ("stylesheet" === resource.type && ("string" !== typeof props.media || false !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
          if (null === resource.instance) {
            var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(
              getStylesheetSelectorFromKey(key)
            );
            if (instance) {
              hoistableRoot = instance._p;
              null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
              resource.state.loading |= 4;
              resource.instance = instance;
              markNodeAsHoistable(instance);
              return;
            }
            instance = hoistableRoot.ownerDocument || hoistableRoot;
            props = stylesheetPropsFromRawProps(props);
            (key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
            instance = instance.createElement("link");
            markNodeAsHoistable(instance);
            var linkInstance = instance;
            linkInstance._p = new Promise(function(resolve, reject) {
              linkInstance.onload = resolve;
              linkInstance.onerror = reject;
            });
            setInitialProperties(instance, "link", props);
            resource.instance = instance;
          }
          null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
          state.stylesheets.set(resource, hoistableRoot);
          (hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
        }
      }
      var estimatedBytesWithinLimit = 0;
      function waitForCommitToBeReady(state, timeoutOffset) {
        state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
        return 0 < state.count || 0 < state.imgCount ? function(commit) {
          var stylesheetTimer = setTimeout(function() {
            state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
            if (state.unsuspend) {
              var unsuspend = state.unsuspend;
              state.unsuspend = null;
              unsuspend();
            }
          }, 6e4 + timeoutOffset);
          0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
          var imgTimer = setTimeout(
            function() {
              state.waitingForImages = false;
              if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
                var unsuspend = state.unsuspend;
                state.unsuspend = null;
                unsuspend();
              }
            },
            (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset
          );
          state.unsuspend = commit;
          return function() {
            state.unsuspend = null;
            clearTimeout(stylesheetTimer);
            clearTimeout(imgTimer);
          };
        } : null;
      }
      function checkIfFullyUnsuspended(state) {
        if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
          if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
          else if (state.unsuspend) {
            var unsuspend = state.unsuspend;
            state.unsuspend = null;
            unsuspend();
          }
        }
      }
      function onUnsuspend() {
        this.count--;
        checkIfFullyUnsuspended(this);
      }
      function onUnsuspendImg() {
        this.imgCount--;
        checkIfFullyUnsuspended(this);
      }
      var precedencesByRoot = null;
      function insertSuspendedStylesheets(state, resources) {
        state.stylesheets = null;
        null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
      }
      function insertStylesheetIntoRoot(root2, resource) {
        if (!(resource.state.loading & 4)) {
          var precedences = precedencesByRoot.get(root2);
          if (precedences) var last = precedences.get(null);
          else {
            precedences = /* @__PURE__ */ new Map();
            precedencesByRoot.set(root2, precedences);
            for (var nodes = root2.querySelectorAll(
              "link[data-precedence],style[data-precedence]"
            ), i = 0; i < nodes.length; i++) {
              var node = nodes[i];
              if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media"))
                precedences.set(node.dataset.precedence, node), last = node;
            }
            last && precedences.set(null, last);
          }
          nodes = resource.instance;
          node = nodes.getAttribute("data-precedence");
          i = precedences.get(node) || last;
          i === last && precedences.set(null, nodes);
          precedences.set(node, nodes);
          this.count++;
          last = onUnsuspend.bind(this);
          nodes.addEventListener("load", last);
          nodes.addEventListener("error", last);
          i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root2 = 9 === root2.nodeType ? root2.head : root2, root2.insertBefore(nodes, root2.firstChild));
          resource.state.loading |= 4;
        }
      }
      var HostTransitionContext = {
        $$typeof: REACT_CONTEXT_TYPE,
        Provider: null,
        Consumer: null,
        _currentValue: sharedNotPendingObject,
        _currentValue2: sharedNotPendingObject,
        _threadCount: 0
      };
      function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
        this.tag = 1;
        this.containerInfo = containerInfo;
        this.pingCache = this.current = this.pendingChildren = null;
        this.timeoutHandle = -1;
        this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
        this.callbackPriority = 0;
        this.expirationTimes = createLaneMap(-1);
        this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
        this.entanglements = createLaneMap(0);
        this.hiddenUpdates = createLaneMap(null);
        this.identifierPrefix = identifierPrefix;
        this.onUncaughtError = onUncaughtError;
        this.onCaughtError = onCaughtError;
        this.onRecoverableError = onRecoverableError;
        this.pooledCache = null;
        this.pooledCacheLanes = 0;
        this.formState = formState;
        this.transitionTypes = null;
        this.incompleteTransitions = /* @__PURE__ */ new Map();
      }
      function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
        containerInfo = new FiberRootNode(
          containerInfo,
          tag,
          hydrate,
          identifierPrefix,
          onUncaughtError,
          onCaughtError,
          onRecoverableError,
          onDefaultTransitionIndicator,
          formState
        );
        tag = 1;
        true === isStrictMode && (tag |= 24);
        isStrictMode = createFiberImplClass(3, null, null, tag);
        containerInfo.current = isStrictMode;
        isStrictMode.stateNode = containerInfo;
        tag = createCache();
        tag.refCount++;
        containerInfo.pooledCache = tag;
        tag.refCount++;
        isStrictMode.memoizedState = {
          element: initialChildren,
          isDehydrated: hydrate,
          cache: tag
        };
        initializeUpdateQueue(isStrictMode);
        return containerInfo;
      }
      function getContextForSubtree(parentComponent) {
        if (!parentComponent) return emptyContextObject;
        parentComponent = emptyContextObject;
        return parentComponent;
      }
      function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
        parentComponent = getContextForSubtree(parentComponent);
        null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
        container = createUpdate(lane);
        container.payload = { element };
        callback = void 0 === callback ? null : callback;
        null !== callback && (container.callback = callback);
        element = enqueueUpdate(rootFiber, container, lane);
        null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
      }
      function markRetryLaneImpl(fiber, retryLane) {
        fiber = fiber.memoizedState;
        if (null !== fiber && null !== fiber.dehydrated) {
          var a = fiber.retryLane;
          fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
        }
      }
      function markRetryLaneIfNotHydrated(fiber, retryLane) {
        markRetryLaneImpl(fiber, retryLane);
        (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
      }
      function attemptContinuousHydration(fiber) {
        if (13 === fiber.tag || 31 === fiber.tag) {
          var root2 = enqueueConcurrentRenderForLane(fiber, 67108864);
          null !== root2 && scheduleUpdateOnFiber(root2, fiber, 67108864);
          markRetryLaneIfNotHydrated(fiber, 67108864);
        }
      }
      function attemptHydrationAtCurrentPriority(fiber) {
        if (13 === fiber.tag || 31 === fiber.tag) {
          var lane = requestUpdateLane();
          lane = getBumpedLaneForHydrationByLane(lane);
          var root2 = enqueueConcurrentRenderForLane(fiber, lane);
          null !== root2 && scheduleUpdateOnFiber(root2, fiber, lane);
          markRetryLaneIfNotHydrated(fiber, lane);
        }
      }
      var _enabled = true;
      function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
        var prevTransition = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        var previousPriority = ReactDOMSharedInternals.p;
        try {
          ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
        } finally {
          ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
        }
      }
      function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
        var prevTransition = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        var previousPriority = ReactDOMSharedInternals.p;
        try {
          ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
        } finally {
          ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
        }
      }
      function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
        if (_enabled) {
          var blockedOn = findInstanceBlockingEvent(nativeEvent);
          if (null === blockedOn)
            dispatchEventForPluginEventSystem(
              domEventName,
              eventSystemFlags,
              nativeEvent,
              return_targetInst,
              targetContainer
            ), clearIfContinuousEvent(domEventName, nativeEvent);
          else if (queueIfContinuousEvent(
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ))
            nativeEvent.stopPropagation();
          else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
            for (; null !== blockedOn; ) {
              var fiber = getInstanceFromNode(blockedOn);
              if (null !== fiber)
                switch (fiber.tag) {
                  case 3:
                    fiber = fiber.stateNode;
                    if (fiber.current.memoizedState.isDehydrated) {
                      var lanes = getHighestPriorityLanes(fiber.pendingLanes);
                      if (0 !== lanes) {
                        var root2 = fiber;
                        root2.pendingLanes |= 2;
                        for (root2.entangledLanes |= 2; lanes; ) {
                          var lane = 1 << 31 - clz32(lanes);
                          root2.entanglements[1] |= lane;
                          lanes &= ~lane;
                        }
                        ensureRootIsScheduled(fiber);
                        0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, false));
                      }
                    }
                    break;
                  case 31:
                  case 13:
                    root2 = enqueueConcurrentRenderForLane(fiber, 2), null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
                }
              fiber = findInstanceBlockingEvent(nativeEvent);
              null === fiber && dispatchEventForPluginEventSystem(
                domEventName,
                eventSystemFlags,
                nativeEvent,
                return_targetInst,
                targetContainer
              );
              if (fiber === blockedOn) break;
              blockedOn = fiber;
            }
            null !== blockedOn && nativeEvent.stopPropagation();
          } else
            dispatchEventForPluginEventSystem(
              domEventName,
              eventSystemFlags,
              nativeEvent,
              null,
              targetContainer
            );
        }
      }
      function findInstanceBlockingEvent(nativeEvent) {
        nativeEvent = getEventTarget(nativeEvent);
        return findInstanceBlockingTarget(nativeEvent);
      }
      var return_targetInst = null;
      function findInstanceBlockingTarget(targetNode) {
        return_targetInst = null;
        targetNode = getClosestInstanceFromNode(targetNode);
        if (null !== targetNode) {
          var nearestMounted = getNearestMountedFiber(targetNode);
          if (null === nearestMounted) targetNode = null;
          else {
            var tag = nearestMounted.tag;
            if (13 === tag) {
              targetNode = getSuspenseInstanceFromFiber(nearestMounted);
              if (null !== targetNode) return targetNode;
              targetNode = null;
            } else if (31 === tag) {
              targetNode = getActivityInstanceFromFiber(nearestMounted);
              if (null !== targetNode) return targetNode;
              targetNode = null;
            } else if (3 === tag) {
              if (nearestMounted.stateNode.current.memoizedState.isDehydrated)
                return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
              targetNode = null;
            } else nearestMounted !== targetNode && (targetNode = null);
          }
        }
        return_targetInst = targetNode;
        return null;
      }
      function getEventPriority(domEventName) {
        switch (domEventName) {
          case "beforetoggle":
          case "cancel":
          case "click":
          case "close":
          case "contextmenu":
          case "copy":
          case "cut":
          case "auxclick":
          case "dblclick":
          case "dragend":
          case "dragstart":
          case "drop":
          case "focusin":
          case "focusout":
          case "input":
          case "invalid":
          case "keydown":
          case "keypress":
          case "keyup":
          case "mousedown":
          case "mouseup":
          case "paste":
          case "pause":
          case "play":
          case "pointercancel":
          case "pointerdown":
          case "pointerup":
          case "ratechange":
          case "reset":
          case "seeked":
          case "submit":
          case "toggle":
          case "touchcancel":
          case "touchend":
          case "touchstart":
          case "volumechange":
          case "change":
          case "selectionchange":
          case "textInput":
          case "compositionstart":
          case "compositionend":
          case "compositionupdate":
          case "beforeblur":
          case "afterblur":
          case "beforeinput":
          case "blur":
          case "fullscreenchange":
          case "fullscreenerror":
          case "focus":
          case "hashchange":
          case "popstate":
          case "select":
          case "selectstart":
            return 2;
          case "drag":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "mousemove":
          case "mouseout":
          case "mouseover":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "resize":
          case "scroll":
          case "touchmove":
          case "wheel":
          case "mouseenter":
          case "mouseleave":
          case "pointerenter":
          case "pointerleave":
            return 8;
          case "message":
            switch (getCurrentPriorityLevel()) {
              case ImmediatePriority:
                return 2;
              case UserBlockingPriority:
                return 8;
              case NormalPriority$1:
              case LowPriority:
                return 32;
              case IdlePriority:
                return 268435456;
              default:
                return 32;
            }
          default:
            return 32;
        }
      }
      var hasScheduledReplayAttempt = false;
      var queuedFocus = null;
      var queuedDrag = null;
      var queuedMouse = null;
      var queuedPointers = /* @__PURE__ */ new Map();
      var queuedPointerCaptures = /* @__PURE__ */ new Map();
      var queuedExplicitHydrationTargets = [];
      var discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
        " "
      );
      function clearIfContinuousEvent(domEventName, nativeEvent) {
        switch (domEventName) {
          case "focusin":
          case "focusout":
            queuedFocus = null;
            break;
          case "dragenter":
          case "dragleave":
            queuedDrag = null;
            break;
          case "mouseover":
          case "mouseout":
            queuedMouse = null;
            break;
          case "pointerover":
          case "pointerout":
            queuedPointers.delete(nativeEvent.pointerId);
            break;
          case "gotpointercapture":
          case "lostpointercapture":
            queuedPointerCaptures.delete(nativeEvent.pointerId);
        }
      }
      function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
        if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent)
          return existingQueuedEvent = {
            blockedOn,
            domEventName,
            eventSystemFlags,
            nativeEvent,
            targetContainers: [targetContainer]
          }, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
        existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
        blockedOn = existingQueuedEvent.targetContainers;
        null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
        return existingQueuedEvent;
      }
      function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
        switch (domEventName) {
          case "focusin":
            return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedFocus,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            ), true;
          case "dragenter":
            return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedDrag,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            ), true;
          case "mouseover":
            return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedMouse,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            ), true;
          case "pointerover":
            var pointerId = nativeEvent.pointerId;
            queuedPointers.set(
              pointerId,
              accumulateOrCreateContinuousQueuedReplayableEvent(
                queuedPointers.get(pointerId) || null,
                blockedOn,
                domEventName,
                eventSystemFlags,
                targetContainer,
                nativeEvent
              )
            );
            return true;
          case "gotpointercapture":
            return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(
              pointerId,
              accumulateOrCreateContinuousQueuedReplayableEvent(
                queuedPointerCaptures.get(pointerId) || null,
                blockedOn,
                domEventName,
                eventSystemFlags,
                targetContainer,
                nativeEvent
              )
            ), true;
        }
        return false;
      }
      function attemptExplicitHydrationTarget(queuedTarget) {
        var targetInst = getClosestInstanceFromNode(queuedTarget.target);
        if (null !== targetInst) {
          var nearestMounted = getNearestMountedFiber(targetInst);
          if (null !== nearestMounted) {
            if (targetInst = nearestMounted.tag, 13 === targetInst) {
              if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
                queuedTarget.blockedOn = targetInst;
                runWithPriority(queuedTarget.priority, function() {
                  attemptHydrationAtCurrentPriority(nearestMounted);
                });
                return;
              }
            } else if (31 === targetInst) {
              if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
                queuedTarget.blockedOn = targetInst;
                runWithPriority(queuedTarget.priority, function() {
                  attemptHydrationAtCurrentPriority(nearestMounted);
                });
                return;
              }
            } else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
              queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
              return;
            }
          }
        }
        queuedTarget.blockedOn = null;
      }
      function attemptReplayContinuousQueuedEvent(queuedEvent) {
        if (null !== queuedEvent.blockedOn) return false;
        for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length; ) {
          var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
          if (null === nextBlockedOn) {
            nextBlockedOn = queuedEvent.nativeEvent;
            var nativeEventClone = new nextBlockedOn.constructor(
              nextBlockedOn.type,
              nextBlockedOn
            );
            currentReplayingEvent = nativeEventClone;
            nextBlockedOn.target.dispatchEvent(nativeEventClone);
            currentReplayingEvent = null;
          } else
            return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, false;
          targetContainers.shift();
        }
        return true;
      }
      function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
        attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
      }
      function replayUnblockedEvents() {
        hasScheduledReplayAttempt = false;
        null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
        null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
        null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
        queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
        queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
      }
      function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
        queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = true, Scheduler.unstable_scheduleCallback(
          Scheduler.unstable_NormalPriority,
          replayUnblockedEvents
        )));
      }
      var lastScheduledReplayQueue = null;
      function scheduleReplayQueueIfNeeded(formReplayingQueue) {
        lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(
          Scheduler.unstable_NormalPriority,
          function() {
            lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
            for (var i = 0; i < formReplayingQueue.length; i += 3) {
              var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
              if ("function" !== typeof submitterOrAction)
                if (null === findInstanceBlockingTarget(submitterOrAction || form))
                  continue;
                else break;
              var formInst = getInstanceFromNode(form);
              null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(
                formInst,
                {
                  pending: true,
                  data: formData,
                  method: form.method,
                  action: submitterOrAction
                },
                submitterOrAction,
                formData
              ));
            }
          }
        ));
      }
      function retryIfBlockedOn(unblocked) {
        function unblock(queuedEvent) {
          return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
        }
        null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
        null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
        null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
        queuedPointers.forEach(unblock);
        queuedPointerCaptures.forEach(unblock);
        for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
          var queuedTarget = queuedExplicitHydrationTargets[i];
          queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
        }
        for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn); )
          attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
        i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
        if (null != i)
          for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
            var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
            if ("function" === typeof submitterOrAction)
              formProps || scheduleReplayQueueIfNeeded(i);
            else if (formProps) {
              var action = null;
              if (submitterOrAction && submitterOrAction.hasAttribute("formAction"))
                if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null)
                  action = formProps.formAction;
                else {
                  if (null !== findInstanceBlockingTarget(form)) continue;
                }
              else action = formProps.action;
              "function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
              scheduleReplayQueueIfNeeded(i);
            }
          }
      }
      function defaultOnDefaultTransitionIndicator() {
        function handleNavigate(event) {
          event.canIntercept && "react-transition" === event.info && event.intercept({
            handler: function() {
              return new Promise(function(resolve) {
                return pendingResolve = resolve;
              });
            },
            focusReset: "manual",
            scroll: "manual"
          });
        }
        function handleNavigateComplete() {
          null !== pendingResolve && (pendingResolve(), pendingResolve = null);
          isCancelled || setTimeout(startFakeNavigation, 20);
        }
        function startFakeNavigation() {
          if (!isCancelled && !navigation.transition) {
            var currentEntry = navigation.currentEntry;
            currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
              state: currentEntry.getState(),
              info: "react-transition",
              history: "replace"
            });
          }
        }
        if ("object" === typeof navigation) {
          var isCancelled = false, pendingResolve = null;
          navigation.addEventListener("navigate", handleNavigate);
          navigation.addEventListener("navigatesuccess", handleNavigateComplete);
          navigation.addEventListener("navigateerror", handleNavigateComplete);
          setTimeout(startFakeNavigation, 100);
          return function() {
            isCancelled = true;
            navigation.removeEventListener("navigate", handleNavigate);
            navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
            navigation.removeEventListener("navigateerror", handleNavigateComplete);
            null !== pendingResolve && (pendingResolve(), pendingResolve = null);
          };
        }
      }
      function ReactDOMRoot(internalRoot) {
        this._internalRoot = internalRoot;
      }
      ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
        var root2 = this._internalRoot;
        if (null === root2) throw Error(formatProdErrorMessage(409));
        var current = root2.current, lane = requestUpdateLane();
        updateContainerImpl(current, lane, children, root2, null, null);
      };
      ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
        var root2 = this._internalRoot;
        if (null !== root2) {
          this._internalRoot = null;
          var container = root2.containerInfo;
          updateContainerImpl(root2.current, 2, null, root2, null, null);
          flushSyncWork$1();
          container[internalContainerInstanceKey] = null;
        }
      };
      function ReactDOMHydrationRoot(internalRoot) {
        this._internalRoot = internalRoot;
      }
      ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
        if (target) {
          var updatePriority = resolveUpdatePriority();
          target = { blockedOn: null, target, priority: updatePriority };
          for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++) ;
          queuedExplicitHydrationTargets.splice(i, 0, target);
          0 === i && attemptExplicitHydrationTarget(target);
        }
      };
      var isomorphicReactPackageVersion$jscomp$inline_2043 = React4.version;
      if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043)
        throw Error(
          formatProdErrorMessage(
            527,
            isomorphicReactPackageVersion$jscomp$inline_2043,
            "19.3.1"
          )
        );
      ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
        var fiber = componentOrElement._reactInternals;
        if (void 0 === fiber) {
          if ("function" === typeof componentOrElement.render)
            throw Error(formatProdErrorMessage(188));
          componentOrElement = Object.keys(componentOrElement).join(",");
          throw Error(formatProdErrorMessage(268, componentOrElement));
        }
        componentOrElement = findCurrentFiberUsingSlowPath(fiber);
        componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
        componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
        return componentOrElement;
      };
      var internals$jscomp$inline_2586 = {
        bundleType: 0,
        version: "19.3.1",
        rendererPackageName: "react-dom",
        currentDispatcherRef: ReactSharedInternals,
        reconcilerVersion: "19.3.1"
      };
      if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
        hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
        if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber)
          try {
            rendererID = hook$jscomp$inline_2587.inject(
              internals$jscomp$inline_2586
            ), injectedHook = hook$jscomp$inline_2587;
          } catch (err) {
          }
      }
      var hook$jscomp$inline_2587;
      exports.createRoot = function(container, options2) {
        if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
        var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
        null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError));
        options2 = createFiberRoot(
          container,
          1,
          false,
          null,
          null,
          isStrictMode,
          identifierPrefix,
          null,
          onUncaughtError,
          onCaughtError,
          onRecoverableError,
          defaultOnDefaultTransitionIndicator
        );
        container[internalContainerInstanceKey] = options2.current;
        listenToAllSupportedEvents(container);
        return new ReactDOMRoot(options2);
      };
      exports.hydrateRoot = function(container, initialChildren, options2) {
        if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
        var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError, formState = null;
        null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError), void 0 !== options2.formState && (formState = options2.formState));
        initialChildren = createFiberRoot(
          container,
          1,
          true,
          initialChildren,
          null != options2 ? options2 : null,
          isStrictMode,
          identifierPrefix,
          formState,
          onUncaughtError,
          onCaughtError,
          onRecoverableError,
          defaultOnDefaultTransitionIndicator
        );
        initialChildren.context = getContextForSubtree(null);
        options2 = initialChildren.current;
        isStrictMode = requestUpdateLane();
        isStrictMode = getBumpedLaneForHydrationByLane(isStrictMode);
        identifierPrefix = createUpdate(isStrictMode);
        identifierPrefix.callback = null;
        enqueueUpdate(options2, identifierPrefix, isStrictMode);
        options2 = isStrictMode;
        initialChildren.current.lanes = options2;
        markRootUpdated$1(initialChildren, options2);
        ensureRootIsScheduled(initialChildren);
        container[internalContainerInstanceKey] = initialChildren.current;
        listenToAllSupportedEvents(container);
        return new ReactDOMHydrationRoot(initialChildren);
      };
      exports.version = "19.3.1";
    }
  });

  // node_modules/react-dom/client.js
  var require_client = __commonJS({
    "node_modules/react-dom/client.js"(exports, module) {
      "use strict";
      function checkDCE() {
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
          return;
        }
        if (false) {
          throw new Error("^_^");
        }
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
        } catch (err) {
          console.error(err);
        }
      }
      if (true) {
        checkDCE();
        module.exports = require_react_dom_client_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/react/cjs/react-jsx-runtime.production.js
  var require_react_jsx_runtime_production = __commonJS({
    "node_modules/react/cjs/react-jsx-runtime.production.js"(exports) {
      "use strict";
      var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
      var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
      function jsxProd(type, config, maybeKey) {
        var key = null;
        void 0 !== maybeKey && (key = "" + maybeKey);
        void 0 !== config.key && (key = "" + config.key);
        if ("key" in config) {
          maybeKey = {};
          for (var propName in config)
            "key" !== propName && (maybeKey[propName] = config[propName]);
        } else maybeKey = config;
        config = maybeKey.ref;
        return {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          ref: void 0 !== config ? config : null,
          props: maybeKey
        };
      }
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.jsx = jsxProd;
      exports.jsxs = jsxProd;
    }
  });

  // node_modules/react/jsx-runtime.js
  var require_jsx_runtime = __commonJS({
    "node_modules/react/jsx-runtime.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_react_jsx_runtime_production();
      } else {
        module.exports = null;
      }
    }
  });

  // src/main.tsx
  var import_client = __toESM(require_client());

  // node_modules/@instinct/files/index.js
  var import_react = __toESM(require_react());
  function FileRouter({ children }) {
    return import_react.default.createElement(import_react.default.Fragment, null, children);
  }

  // src/App.tsx
  var import_react8 = __toESM(require_react());

  // src/photos/hero-portrait.webp
  var hero_portrait_default = "./hero-portrait-DLEEJPTN.webp";

  // src/photos/print-night.webp
  var print_night_default = "./print-night-C7RYA7L3.webp";

  // src/photos/print-green.webp
  var print_green_default = "./print-green-PPBJYCIA.webp";

  // src/photos/print-denim.webp
  var print_denim_default = "./print-denim-QKVDW262.webp";

  // src/photos/masks/portrait-green.webp
  var portrait_green_default = "./portrait-green-DXLZIMFU.webp";

  // src/photos/masks/portrait-dark.webp
  var portrait_dark_default = "./portrait-dark-AM5BTGTO.webp";

  // src/EditorProps.tsx
  var import_jsx_runtime = __toESM(require_jsx_runtime());
  var edge = "rgba(255,255,255,0.55)";
  var soft = "rgba(255,255,255,0.28)";
  var accent = "rgba(255,255,255,0.85)";
  function TimelineProp({ className }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className, viewBox: "0 0 220 96", fill: "none", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "tl-glass", x1: "0", y1: "0", x2: "0.6", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#fff", stopOpacity: "0.32" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.55", stopColor: "#fff", stopOpacity: "0.08" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#fff", stopOpacity: "0.18" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "0.6", y: "0.6", width: "218.8", height: "94.8", rx: "13", fill: "url(#tl-glass)", stroke: edge, strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "10", y: "9", width: "200", height: "1", fill: soft, opacity: "0.5" }),
      Array.from({ length: 21 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: 10 + i * 10, y: "13", width: "1", height: i % 5 === 0 ? 4 : 2, fill: soft, opacity: "0.55" }, i)),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "10", y: "24", width: "86", height: "9", rx: "4.5", fill: "#fff", opacity: "0.22", stroke: soft, strokeWidth: "0.8" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "102", y: "24", width: "58", height: "9", rx: "4.5", fill: "#fff", opacity: "0.12", stroke: soft, strokeWidth: "0.8" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "10", y: "39", width: "124", height: "9", rx: "4.5", fill: "#fff", opacity: "0.16", stroke: soft, strokeWidth: "0.8" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { className: "pg-ep-keys", children: [26, 54, 82, 110].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x, y: "55", width: "7", height: "7", rx: "1.4", transform: `rotate(45 ${x + 3.5} 58.5)`, fill: "none", stroke: accent, strokeWidth: "1.1" }, x)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { className: "pg-ep-wave", children: Array.from({ length: 34 }).map((_, i) => {
        const h = 3 + Math.abs(Math.sin(i * 1.7)) * 13;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: 12 + i * 5.8, y: 82 - h / 2, width: "2", height: h, rx: "1", fill: soft, opacity: "0.75" }, i);
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { className: "pg-ep-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "116", y: "8", width: "1.4", height: "80", fill: "#fff", opacity: "0.9" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M112 6 L121.4 6 L116.7 12 Z", fill: "#fff" })
      ] })
    ] });
  }
  function LayersProp({ className }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className, viewBox: "0 0 150 150", fill: "none", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "ly-glass", x1: "0", y1: "0", x2: "0.7", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#fff", stopOpacity: "0.34" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.6", stopColor: "#fff", stopOpacity: "0.08" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#fff", stopOpacity: "0.2" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "10.6", y: "6.6", width: "128.8", height: "136.8", rx: "12", fill: "url(#ly-glass)", stroke: edge, strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "22", y: "20", width: "106", height: "22", rx: "5", fill: "#fff", opacity: "0.14", stroke: soft, strokeWidth: "0.8" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "22", y: "48", width: "106", height: "22", rx: "5", fill: "#fff", opacity: "0.1", stroke: soft, strokeWidth: "0.8" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "22", y: "76", width: "106", height: "22", rx: "5", fill: "#fff", opacity: "0.07", stroke: soft, strokeWidth: "0.8" }),
      [20, 48, 76].map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "28", y: y + 5, width: "12", height: "12", rx: "2", fill: "#fff", opacity: "0.4" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "46", y: y + 8, width: "40", height: "2", rx: "1", fill: "#fff", opacity: "0.55" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "46", y: y + 13, width: "26", height: "2", rx: "1", fill: "#fff", opacity: "0.3" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "118", cy: y + 11, r: "3", fill: "none", stroke: soft, strokeWidth: "1" })
      ] }, y)),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { className: "pg-ep-swatches", children: ["#f4f2ee", "#c9c4bd", "#8a847c", "#4a463f", "#1b1a18"].map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: 24 + i * 16, y: "110", width: "11", height: "11", rx: "2.5", fill: c, stroke: soft, strokeWidth: "0.7", opacity: "0.95", style: { animationDelay: `${i * 220}ms` } }, c)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "24", y: "130", width: "60", height: "1", fill: soft, opacity: "0.5" })
    ] });
  }
  function PenProp({ className }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className, viewBox: "0 0 120 120", fill: "none", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "pn-glass", x1: "0", y1: "0", x2: "0.7", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#fff", stopOpacity: "0.32" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.6", stopColor: "#fff", stopOpacity: "0.08" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#fff", stopOpacity: "0.18" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "8.6", y: "8.6", width: "102.8", height: "102.8", rx: "12", fill: "url(#pn-glass)", stroke: edge, strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 10 h9 M10 10 v9 M110 10 h-9 M110 10 v9 M10 110 h9 M10 110 v-9 M110 110 h-9 M110 110 v-9", stroke: soft, strokeWidth: "1.2", opacity: "0.7" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { className: "pg-ep-path", d: "M26 92 C 44 40, 76 40, 94 88", stroke: "#fff", strokeWidth: "1.6", strokeLinecap: "round", opacity: "0.9" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { className: "pg-ep-handles", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M60 62 L38 44 M60 62 L84 46", stroke: soft, strokeWidth: "1" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "38", cy: "44", r: "2.6", fill: "#fff", opacity: "0.9" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "84", cy: "46", r: "2.6", fill: "#fff", opacity: "0.9" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "22", y: "88", width: "8", height: "8", fill: "#fff", opacity: "0.95" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "90", y: "84", width: "8", height: "8", fill: "#fff", opacity: "0.95" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "56", y: "58", width: "8", height: "8", fill: "none", stroke: "#fff", strokeWidth: "1.4" })
    ] });
  }

  // src/photos/clips/c1.mp4
  var c1_default = "./c1-JZXFKPRS.mp4";

  // src/photos/clips/c2.mp4
  var c2_default = "./c2-H7X3K6SP.mp4";

  // src/photos/clips/c3.mp4
  var c3_default = "./c3-3ZFTSFRC.mp4";

  // src/photos/clips/c4.mp4
  var c4_default = "./c4-OPASD74Q.mp4";

  // src/photos/clips/c5.mp4
  var c5_default = "./c5-UYCRYZFR.mp4";

  // src/photos/clips/c6.mp4
  var c6_default = "./c6-BRJBX6CY.mp4";

  // src/photos/clips/c1.jpg
  var c1_default2 = "./c1-PEU4WQC2.jpg";

  // src/photos/clips/c2.jpg
  var c2_default2 = "./c2-UXYK4XAY.jpg";

  // src/photos/clips/c3.jpg
  var c3_default2 = "./c3-FMORULDA.jpg";

  // src/photos/clips/c4.jpg
  var c4_default2 = "./c4-A3CYBVVC.jpg";

  // src/photos/clips/c5.jpg
  var c5_default2 = "./c5-HCTGOZ5E.jpg";

  // src/photos/clips/c6.jpg
  var c6_default2 = "./c6-BS66VPL7.jpg";

  // src/Posters.tsx
  var import_react3 = __toESM(require_react());

  // src/photos/posters/p01.jpg
  var p01_default = "./p01-JGQIPQQK.jpg";

  // src/photos/posters/p02.jpg
  var p02_default = "./p02-EQKFZYRY.jpg";

  // src/photos/posters/p03.jpg
  var p03_default = "./p03-T6YZDIAY.jpg";

  // src/photos/posters/p04.jpg
  var p04_default = "./p04-JXQOFYDL.jpg";

  // src/photos/posters/p05.jpg
  var p05_default = "./p05-UGMO6NRL.jpg";

  // src/photos/posters/p06.jpg
  var p06_default = "./p06-7SFFSKHT.jpg";

  // src/photos/posters/p07.jpg
  var p07_default = "./p07-S7TAWAIU.jpg";

  // src/photos/posters/p08.jpg
  var p08_default = "./p08-4GOE5AEN.jpg";

  // src/photos/posters/p09.jpg
  var p09_default = "./p09-O4TQ6AXF.jpg";

  // src/photos/posters/p10.jpg
  var p10_default = "./p10-TJ4IQDKB.jpg";

  // src/photos/posters/p11.jpg
  var p11_default = "./p11-YAL77BXY.jpg";

  // src/photos/posters/p12.jpg
  var p12_default = "./p12-EU7KGQGZ.jpg";

  // src/photos/posters/p13.jpg
  var p13_default = "./p13-J4ERWP7H.jpg";

  // src/photos/posters/p14.jpg
  var p14_default = "./p14-JH5EFXJ4.jpg";

  // src/photos/posters/p15.jpg
  var p15_default = "./p15-H3TJLMVX.jpg";

  // src/photos/posters/p16.jpg
  var p16_default = "./p16-VZNPDO6V.jpg";

  // src/photos/posters/p17.jpg
  var p17_default = "./p17-4K45XN5D.jpg";

  // src/photos/posters/p18.jpg
  var p18_default = "./p18-3RHSDEDZ.jpg";

  // src/photos/posters/p19.jpg
  var p19_default = "./p19-XT3NVQXK.jpg";

  // src/photos/posters/p20.jpg
  var p20_default = "./p20-4FRLJNJW.jpg";

  // src/photos/posters/p21.jpg
  var p21_default = "./p21-745MWZJX.jpg";

  // src/photos/posters/p22.jpg
  var p22_default = "./p22-3NXH5OPB.jpg";

  // src/photos/posters/p23.jpg
  var p23_default = "./p23-LID5K2T7.jpg";

  // src/photos/posters/p24.jpg
  var p24_default = "./p24-J6PLAVNL.jpg";

  // src/photos/posters/p25.jpg
  var p25_default = "./p25-7XUQB2PL.jpg";

  // src/photos/posters/p26.jpg
  var p26_default = "./p26-BTL4D37W.jpg";

  // src/photos/posters/p27.jpg
  var p27_default = "./p27-DE7AAEYN.jpg";

  // src/photos/posters/p28.jpg
  var p28_default = "./p28-5YKSGNM3.jpg";

  // src/photos/posters/p29.jpg
  var p29_default = "./p29-3OR4ETMC.jpg";

  // src/photos/posters/p30.jpg
  var p30_default = "./p30-XG36LR46.jpg";

  // src/photos/posters/p31.jpg
  var p31_default = "./p31-24XCBKLM.jpg";

  // src/photos/posters/p32.jpg
  var p32_default = "./p32-XUHLOPWZ.jpg";

  // src/photos/posters/p33.jpg
  var p33_default = "./p33-7RIXTAM4.jpg";

  // src/photos/posters/p34.jpg
  var p34_default = "./p34-RY24OE5K.jpg";

  // src/photos/posters/p35.jpg
  var p35_default = "./p35-D4FVDRMC.jpg";

  // src/photos/posters/p36.jpg
  var p36_default = "./p36-ZT4VHCXI.jpg";

  // src/data.ts
  var posters = [
    {
      id: "p01",
      src: p01_default,
      title: "Tommy lockup",
      tag: "Identity",
      what: "My own mark: the word TOMMY cut from a black field, a leaf drawn in one line beside it, and the line \u062A\u0635\u0645\u064A\u0645\u0643 \u0641\u064A \u0627\u0645\u0627\u0646 underneath.",
      width: 500,
      height: 500,
      format: "Square, 1:1",
      made: "Custom letterforms, one-line leaf drawing, black field."
    },
    {
      id: "p02",
      src: p02_default,
      title: "Morning coffee",
      tag: "Social",
      what: "Story ad for a coffee shop: beans, cups and a croissant stacked on card panels under a phone-notification shape, with three order buttons below.",
      width: 360,
      height: 720,
      format: "Story, 9:16",
      made: "Product photography, tan and cream palette, interface mock card."
    },
    {
      id: "p03",
      src: p03_default,
      title: "Rachel Callins",
      tag: "Fashion",
      what: "Fashion story: one model in black against white, cut into a four-frame editorial grid, closed by a shop bar at the foot.",
      width: 360,
      height: 720,
      format: "Story, 9:16",
      made: "Four studio photos, hard crop, black on white."
    },
    {
      id: "p04",
      src: p04_default,
      title: "Defence day",
      tag: "Campaign",
      what: "Graduation promo for a law graduate: portrait in a suit and tarboosh holding a gavel, framed in gold, with the Arabic headline for Tuesday\u2019s defence across the lower third.",
      width: 736,
      height: 914,
      format: "Portrait, 4:5",
      made: "Portrait photography, gilded Arabic serif, warm grade."
    },
    {
      id: "p05",
      src: p05_default,
      title: "El Makhbaz",
      tag: "Campaign",
      what: "Bakery ad: a croissant and coffee on a plate inside a drawn cream frame, with the order line and the shop\u2019s handle in the foot.",
      width: 1414,
      height: 1999,
      format: "Portrait, 1:1.41",
      made: "Product photo, drawn frame, cream and olive palette."
    },
    {
      id: "p06",
      src: p06_default,
      title: "Book lovers",
      tag: "Social",
      what: "Meetup post for a travel-ideas page: a speaker mid-sentence, the headline marked over him in highlighter yellow.",
      width: 1536,
      height: 1024,
      format: "Landscape, 3:2",
      made: "Event photograph, marker-yellow highlights, Arabic display type."
    },
    {
      id: "p07",
      src: p07_default,
      title: "Dental pad",
      tag: "Print",
      what: "Prescription pad for a dental practice: a tooth drawn in one line, the clinic details in Arabic and English, and a blank script area.",
      width: 1414,
      height: 1999,
      format: "Print, A5",
      made: "Line illustration, clinical light palette, bilingual type.",
      note: "The address and phone in the artwork are template placeholders."
    },
    {
      id: "p08",
      src: p08_default,
      title: "The star",
      tag: "Seasonal",
      what: "Christmas piece: the star over Bethlehem with three shepherds on the ridge, built from layered night photographs.",
      width: 1080,
      height: 1350,
      format: "Post, 4:5",
      made: "Layered night photography, star flare, painted horizon."
    },
    {
      id: "p09",
      src: p09_default,
      title: "Renewal",
      tag: "Seasonal",
      what: "Church poster for a season of renewal: Saint George on horseback above the congregation, smoke and gold through the middle.",
      width: 1122,
      height: 1402,
      format: "Post, 4:5",
      made: "Composite of icon painting, smoke, gilded Arabic type."
    },
    {
      id: "p10",
      src: p10_default,
      title: "Lantern",
      tag: "Fashion",
      what: "Ramadan collection post: a woman in an abaya holding a lantern against a sand field, soft serif type at the right.",
      width: 1080,
      height: 1350,
      format: "Post, 4:5",
      made: "Studio photo, lantern light, sand palette."
    },
    {
      id: "p11",
      src: p11_default,
      title: "Eva Maria",
      tag: "Social",
      what: "Welcome post for a team page: the word TEAM set oversized on graph paper behind a tilted photo frame, orange marks tying the two together.",
      width: 1080,
      height: 1350,
      format: "Post, 4:5",
      made: "Graph-paper grid, oversized grotesque, orange accents."
    },
    {
      id: "p12",
      src: p12_default,
      title: "New Capital",
      tag: "Campaign",
      what: "Real-estate ad for a compound in the New Administrative Capital: the tower in a yellow disc over a list of unit features and payment terms.",
      width: 1414,
      height: 2e3,
      format: "Portrait, 1:1.41",
      made: "Architectural photo, yellow disc, Arabic feature list.",
      note: "The phone number in the artwork is a template placeholder."
    },
    {
      id: "p13",
      src: p13_default,
      title: "Collection",
      tag: "Fashion",
      what: "Editorial page: a model in black cut into offset panels with the price set large as the anchor.",
      width: 1414,
      height: 2e3,
      format: "Portrait, 1:1.41",
      made: "Studio photos, offset panel grid, red price tag."
    },
    {
      id: "p14",
      src: p14_default,
      title: "Style elevated",
      tag: "Fashion",
      what: "Sale post: a quarter off a womenswear drop, the model in a cream blazer over a strip of the pieces on offer.",
      width: 1414,
      height: 1999,
      format: "Portrait, 1:1.41",
      made: "Two photos, beige field, soft shadowed type."
    },
    {
      id: "p15",
      src: p15_default,
      title: "Lookbook",
      tag: "Fashion",
      what: "Lookbook cover in burgundy: a seated model, three inset shots, and the collection notes stacked at the right.",
      width: 1414,
      height: 1999,
      format: "Portrait, 1:1.41",
      made: "Three studio photos, burgundy field, serif title."
    },
    {
      id: "p16",
      src: p16_default,
      title: "New men",
      tag: "Fashion",
      what: "Menswear post: NEW MEN running vertically down the left edge beside a model in denim, with a shop button under him.",
      width: 1414,
      height: 1999,
      format: "Portrait, 1:1.41",
      made: "Vertical type, cream field, studio photo."
    },
    {
      id: "p17",
      src: p17_default,
      title: "Sixty percent",
      tag: "Campaign",
      what: "Jewellery promotion: rings and chains photographed close, 60% off set in serif over a blush ground.",
      width: 1414,
      height: 1999,
      format: "Portrait, 1:1.41",
      made: "Macro jewellery photography, blush palette, serif numerals."
    },
    {
      id: "p18",
      src: p18_default,
      title: "Crunch",
      tag: "Social",
      what: "Burger ad on an orange field: the sandwich oversized, the headline \u0645\u0642\u0631\u0645\u0646\u0634 \u0648\u0645\u0648\u0648\u0648\u0635 wrapped around it.",
      width: 1080,
      height: 1350,
      format: "Post, 4:5",
      made: "Cut-out product photo, orange field, Arabic display type.",
      note: "The phone number in the artwork is a template placeholder."
    },
    {
      id: "p19",
      src: p19_default,
      title: "Winter scent",
      tag: "Product",
      what: "Fragrance post for Saudi National Day: a bottle standing on rock in green light, the Arabic line set small beside it.",
      width: 1080,
      height: 1350,
      format: "Post, 4:5",
      made: "Product photo, green gel lighting, Arabic script."
    },
    {
      id: "p20",
      src: p20_default,
      title: "Our burger",
      tag: "Social",
      what: "Second burger post, on a purple-to-orange gradient: the sandwich cut out, a crunch tag over it, and the branch address in the foot.",
      width: 1080,
      height: 1350,
      format: "Post, 4:5",
      made: "Cut-out product photo, gradient field, Arabic type.",
      note: "The address and phone in the artwork are template placeholders."
    },
    {
      id: "p21",
      src: p21_default,
      title: "Crunch burger",
      tag: "Social",
      what: "Burger ad on black: the sandwich cut out at the centre, a two-line Arabic headline above it, and the shop's red mark in the corner.",
      width: 1080,
      height: 1080,
      format: "Post, 1:1",
      made: "Cut-out product photo, black field, Arabic display type."
    },
    {
      id: "p22",
      src: p22_default,
      title: "Coffee day",
      tag: "Social",
      what: "Coffee-day post: the frame filled with roasted beans, a cup seen from above, script lettering laid over the middle and an order button under it.",
      width: 940,
      height: 788,
      format: "Landscape, 6:5",
      made: "Bean texture, overhead cup shot, brush script."
    },
    {
      id: "p23",
      src: p23_default,
      title: "Eleven eleven",
      tag: "Campaign",
      what: "Sale post for 11.11: a filled croissant on a white plate, the date set huge in orange above it, a discount disc and a shop button below.",
      width: 1080,
      height: 1350,
      format: "Post, 4:5",
      made: "Product photo, cream field, orange numerals."
    },
    {
      id: "p24",
      src: p24_default,
      title: "Loaded cart",
      tag: "Campaign",
      what: "Beauty sale post: a shopping cart full of product on a cream field, a starburst sticker of discounts at the top right, the shop line under it.",
      width: 1080,
      height: 1080,
      format: "Post, 1:1",
      made: "Cut-out product photo, starburst badge, cream palette."
    },
    {
      id: "p25",
      src: p25_default,
      title: "New collection",
      tag: "Fashion",
      what: "Collection post: a model seated in beige loungewear inside a thin gold frame, the collection line centred over her.",
      width: 1080,
      height: 1080,
      format: "Post, 1:1",
      made: "Studio photo, gold hairline frame, sand palette."
    },
    {
      id: "p26",
      src: p26_default,
      title: "Half price",
      tag: "Campaign",
      what: "Jewellery offer: two product panels, a watch and a bracelet, on cream with 50% off set in a light serif.",
      width: 1080,
      height: 1080,
      format: "Post, 1:1",
      made: "Two product photos, cream field, serif numerals."
    },
    {
      id: "p27",
      src: p27_default,
      title: "Lanyard",
      tag: "Print",
      what: "Lanyard mockup for a card company: an orange strap and badge in the middle, a blue wave illustration along the foot.",
      width: 1080,
      height: 1620,
      format: "Print, 2:3",
      made: "Product mockup, orange and blue, badge artwork.",
      note: "Brand name in the artwork is a template placeholder."
    },
    {
      id: "p28",
      src: p28_default,
      title: "Two patriarchs",
      tag: "Seasonal",
      what: "Church poster: two patriarchs in white and gold vestments behind an open book, a chalice and oil jars lit gold, Arabic titles across the top.",
      width: 1080,
      height: 1620,
      format: "Poster, 2:3",
      made: "Composite photography, gold light, painted texture."
    },
    {
      id: "p29",
      src: p29_default,
      title: "The scribe",
      tag: "Seasonal",
      what: "Second church poster: an elder saint writing at a desk by lamplight, a hand reaching out of the dark at the foot, gold Arabic titles.",
      width: 1080,
      height: 1620,
      format: "Poster, 2:3",
      made: "Composite photography, firelight, painted texture."
    },
    {
      id: "p30",
      src: p30_default,
      title: "Graduation",
      tag: "Campaign",
      what: "Graduation post for a school: a class photo of children in caps and gowns beside a navy panel carrying the congratulations in gold.",
      width: 2048,
      height: 1393,
      format: "Landscape, 3:2",
      made: "Event photo, navy panel, gold Arabic type."
    },
    {
      id: "p31",
      src: p31_default,
      title: "After",
      tag: "Retouch",
      what: "Retouch sample, the after: a church facade cleaned up, the sky balanced and the plaza emptied, labelled after at the top.",
      width: 1080,
      height: 1440,
      format: "Post, 3:4",
      made: "Photo retouch, colour balance, object removal."
    },
    {
      id: "p32",
      src: p32_default,
      title: "Before",
      tag: "Retouch",
      what: "The same frame before the retouch: flat light, a car left in the plaza, a duller sky. It is shown with the after beside it.",
      width: 1080,
      height: 1440,
      format: "Post, 3:4",
      made: "Original photograph, unretouched."
    },
    {
      id: "p33",
      src: p33_default,
      title: "Fight night",
      tag: "Campaign",
      what: "Gym promo: a coach holding a numbered card in a purple-lit boxing gym, the Arabic line set in neon along the bottom.",
      width: 1280,
      height: 714,
      format: "Landscape, 16:9",
      made: "Event photo, purple gel lighting, neon type."
    },
    {
      id: "p34",
      src: p34_default,
      title: "Father and son",
      tag: "Campaign",
      what: "Conference poster: a father holding a child in warm light, a gold Arabic headline above them and the schedule block at the foot.",
      width: 1080,
      height: 1610,
      format: "Poster, 2:3",
      made: "Portrait photography, gold type, small print block."
    },
    {
      id: "p35",
      src: p35_default,
      title: "Ninety nine",
      tag: "Seasonal",
      what: "Gospel piece: the number 99 in orange on smoke, a small figure hanging from the last digit, the verse set under it.",
      width: 736,
      height: 1308,
      format: "Story, 9:16",
      made: "Numerals as the subject, smoke texture, serif verse."
    },
    {
      id: "p36",
      src: p36_default,
      title: "Moonlit church",
      tag: "Seasonal",
      what: "Night version of the church: the bell tower against a full moon, the building mirrored in the wet ground.",
      width: 941,
      height: 1672,
      format: "Story, 9:16",
      made: "Composite: night sky, moon, wet-ground reflection."
    }
  ];

  // src/worlds.ts
  var worlds = {
    p01: { accent: "#5696d1", glow: "#2a557d", bg: "#090c0f", bg2: "#11141a", ink: "#f6f7f7", rim: "#8ebeeb" },
    p02: { accent: "#eead39", glow: "#916516", bg: "#110e08", bg2: "#1c190e", ink: "#f7f7f6", rim: "#ebca8e" },
    p03: { accent: "#d7844f", glow: "#824926", bg: "#100b09", bg2: "#1a1510", ink: "#f7f7f6", rim: "#ebb28e" },
    p04: { accent: "#e84c3f", glow: "#8d231a", bg: "#110908", bg2: "#1b110f", ink: "#f7f7f6", rim: "#eb958e" },
    p05: { accent: "#e98d3e", glow: "#8e501a", bg: "#110c08", bg2: "#1c160f", ink: "#f7f7f6", rim: "#ebb98e" },
    p06: { accent: "#e89d3f", glow: "#8d5a1a", bg: "#110d08", bg2: "#1b170f", ink: "#f7f7f6", rim: "#ebc28e" },
    p07: { accent: "#4950de", glow: "#212686", bg: "#080910", bg2: "#11101b", ink: "#f6f7f7", rim: "#8e92eb" },
    p08: { accent: "#316df6", glow: "#0c389b", bg: "#060a13", bg2: "#0b0f1f", ink: "#f6f7f7", rim: "#8eaaeb" },
    p09: { accent: "#e16e46", glow: "#883a1f", bg: "#100a08", bg2: "#1b140f", ink: "#f7f7f6", rim: "#eba68e" },
    p10: { accent: "#d1b256", glow: "#7d682a", bg: "#0f0e09", bg2: "#1a1811", ink: "#f7f7f6", rim: "#ebd38e" },
    p11: { accent: "#f68331", glow: "#974811", bg: "#110b07", bg2: "#1d160e", ink: "#f7f7f6", rim: "#ebb48e" },
    p12: { accent: "#f6d931", glow: "#9b860c", bg: "#121007", bg2: "#1d1d0d", ink: "#f7f7f6", rim: "#ebdd8e" },
    p13: { accent: "#d16b56", glow: "#7d382a", bg: "#0f0a09", bg2: "#1a1311", ink: "#f7f7f6", rim: "#eb9d8e" },
    p14: { accent: "#df8647", glow: "#874b20", bg: "#100c08", bg2: "#1b1610", ink: "#f7f7f6", rim: "#ebb48e" },
    p15: { accent: "#f66c31", glow: "#9b370c", bg: "#130a06", bg2: "#1f140b", ink: "#f7f7f6", rim: "#ebaa8e" },
    p16: { accent: "#d39853", glow: "#7f5729", bg: "#0f0c09", bg2: "#1a1711", ink: "#f7f7f6", rim: "#ebc08e" },
    p17: { accent: "#e67e41", glow: "#8b451c", bg: "#100b08", bg2: "#1b150f", ink: "#f7f7f6", rim: "#ebb08e" },
    p18: { accent: "#f66f31", glow: "#9b390c", bg: "#130a06", bg2: "#1f140c", ink: "#f7f7f6", rim: "#ebab8e" },
    p19: { accent: "#31def6", glow: "#0c8a9b", bg: "#061113", bg2: "#0b1a1f", ink: "#f6f7f7", rim: "#8edfeb" },
    p20: { accent: "#7431f6", glow: "#3d0c9b", bg: "#0a0613", bg2: "#140c1f", ink: "#f7f6f7", rim: "#ad8eeb" },
    p21: { accent: "#f67831", glow: "#9b400c", bg: "#130b06", bg2: "#1f150c", ink: "#f7f7f6", rim: "#ebaf8e" },
    p22: { accent: "#f18b36", glow: "#934e14", bg: "#110c08", bg2: "#1c160e", ink: "#f7f7f6", rim: "#ebb88e" },
    p23: { accent: "#f68931", glow: "#974c11", bg: "#110c07", bg2: "#1d160e", ink: "#f7f7f6", rim: "#ebb78e" },
    p24: { accent: "#e7a040", glow: "#8c5c1b", bg: "#100d08", bg2: "#1b180f", ink: "#f7f7f6", rim: "#ebc38e" },
    p25: { accent: "#e06747", glow: "#873620", bg: "#100a08", bg2: "#1b1310", ink: "#f7f7f6", rim: "#eba18e" },
    p26: { accent: "#eb7e3c", glow: "#8f4518", bg: "#110b08", bg2: "#1c150f", ink: "#f7f7f6", rim: "#ebb18e" },
    p27: { accent: "#f67731", glow: "#9b3f0c", bg: "#120a06", bg2: "#1e150c", ink: "#f7f7f6", rim: "#ebaf8e" },
    p28: { accent: "#dc8d4b", glow: "#854f23", bg: "#100c09", bg2: "#1a1610", ink: "#f7f7f6", rim: "#ebb88e" },
    p29: { accent: "#e89c3f", glow: "#8d591a", bg: "#110d08", bg2: "#1b170f", ink: "#f7f7f6", rim: "#ebc18e" },
    p30: { accent: "#3166f6", glow: "#103497", bg: "#070a11", bg2: "#0e101d", ink: "#f6f7f7", rim: "#8ea7eb" },
    p31: { accent: "#eea638", glow: "#916016", bg: "#110d08", bg2: "#1c180e", ink: "#f7f7f6", rim: "#ebc58e" },
    p32: { accent: "#31bbf6", glow: "#0c709b", bg: "#060f12", bg2: "#0c171e", ink: "#f6f7f7", rim: "#8ecfeb" },
    p33: { accent: "#7f37ef", glow: "#461592", bg: "#0b0811", bg2: "#150e1c", ink: "#f7f6f7", rim: "#b28eeb" },
    p34: { accent: "#d19856", glow: "#7d572a", bg: "#0f0c09", bg2: "#1a1711", ink: "#f7f7f6", rim: "#ebc08e" },
    p35: { accent: "#f68b31", glow: "#9b4e0c", bg: "#130c06", bg2: "#1f170b", ink: "#f7f7f6", rim: "#ebb88e" },
    p36: { accent: "#e88d3e", glow: "#8d501a", bg: "#110c08", bg2: "#1b160f", ink: "#f7f7f6", rim: "#ebb98e" }
  };

  // src/data-ar.ts
  var posterAr = {
    p01: {
      title: "\u0634\u0639\u0627\u0631 \u062A\u0648\u0645\u064A",
      what: "\u0634\u0639\u0627\u0631 \u0628\u062A\u0635\u0645\u064A\u0645\u064A: \u0643\u0644\u0645\u0629 TOMMY \u0645\u0642\u0637\u0648\u0639\u0629 \u0645\u0646 \u062E\u0644\u0641\u064A\u0629 \u0633\u0648\u062F\u0627\u0621\u060C \u0648\u0648\u0631\u0642\u0629 \u0645\u0631\u0633\u0648\u0645\u0629 \u0628\u062E\u0637 \u0648\u0627\u062D\u062F \u062C\u0627\u0646\u0628\u0647\u0627\u060C \u0648\u062A\u062D\u062A\u0647\u0627 \xAB\u062A\u0635\u0645\u064A\u0645\u0643 \u0641\u064A \u0623\u0645\u0627\u0646\xBB.",
      made: "\u062D\u0631\u0648\u0641 \u0645\u0631\u0633\u0648\u0645\u0629 \u064A\u062F\u0648\u064A\u064B\u0627\u060C \u0648\u0631\u0642\u0629 \u0628\u062E\u0637 \u0648\u0627\u062D\u062F\u060C \u062E\u0644\u0641\u064A\u0629 \u0633\u0648\u062F\u0627\u0621."
    },
    p02: {
      title: "\u0642\u0647\u0648\u0629 \u0627\u0644\u0635\u0628\u0627\u062D",
      what: "\u0625\u0639\u0644\u0627\u0646 \u0633\u062A\u0648\u0631\u064A \u0644\u0645\u062D\u0644 \u0642\u0647\u0648\u0629: \u062D\u0628\u0648\u0628 \u0648\u0641\u0646\u0627\u062C\u064A\u0646 \u0648\u0643\u0631\u0648\u0627\u0633\u0648\u0646 \u0645\u0631\u0643\u0651\u0628\u064A\u0646 \u0639\u0644\u0649 \u0643\u0631\u0648\u062A \u062A\u062D\u062A \u0634\u0643\u0644 \u0625\u0634\u0639\u0627\u0631 \u0645\u0648\u0628\u0627\u064A\u0644\u060C \u0648\u062A\u062D\u062A\u0647 \u062B\u0644\u0627\u062B \u0623\u0632\u0631\u0627\u0631 \u0644\u0644\u0637\u0644\u0628.",
      made: "\u062A\u0635\u0648\u064A\u0631 \u0645\u0646\u062A\u062C\u0627\u062A\u060C \u0623\u0644\u0648\u0627\u0646 \u0628\u064A\u062C \u0648\u0643\u0631\u064A\u0645\u064A\u060C \u0648\u0627\u062C\u0647\u0629 \u0645\u0648\u0628\u0627\u064A\u0644 \u0645\u0631\u0633\u0648\u0645\u0629."
    },
    p03: {
      title: "\u0631\u0627\u0634\u064A\u0644 \u0643\u0627\u0644\u064A\u0646\u0632",
      what: "\u0633\u062A\u0648\u0631\u064A \u0623\u0632\u064A\u0627\u0621: \u0645\u0648\u062F\u064A\u0644 \u0628\u0627\u0644\u0623\u0633\u0648\u062F \u0639\u0644\u0649 \u0623\u0628\u064A\u0636\u060C \u0645\u0642\u0633\u0651\u0645\u0629 \u0639\u0644\u0649 \u0634\u0628\u0643\u0629 \u0623\u0631\u0628\u0639 \u0635\u0648\u0631\u060C \u0648\u0645\u0642\u0641\u0648\u0644\u0629 \u0628\u0634\u0631\u064A\u0637 \u0645\u062A\u062C\u0631 \u0641\u064A \u0627\u0644\u0623\u0633\u0641\u0644.",
      made: "\u0623\u0631\u0628\u0639 \u0635\u0648\u0631 \u0627\u0633\u062A\u0648\u062F\u064A\u0648\u060C \u0642\u0635\u0651 \u062D\u0627\u062F\u060C \u0623\u0633\u0648\u062F \u0639\u0644\u0649 \u0623\u0628\u064A\u0636."
    },
    p04: {
      title: "\u064A\u0648\u0645 \u0627\u0644\u0645\u0646\u0627\u0642\u0634\u0629",
      what: "\u0625\u0639\u0644\u0627\u0646 \u062A\u062E\u0631\u0651\u062C \u0644\u0645\u062D\u0627\u0645\u064A\u0629: \u0628\u0648\u0631\u062A\u0631\u064A\u0647 \u0628\u0627\u0644\u0628\u062F\u0644\u0629 \u0648\u0627\u0644\u0637\u0631\u0628\u0648\u0634 \u0645\u0627\u0633\u0643\u0629 \u0634\u0627\u0643\u0648\u0634 \u0627\u0644\u0645\u062D\u0643\u0645\u0629\u060C \u0645\u0624\u0637\u0651\u0631 \u0628\u0627\u0644\u0630\u0647\u0628\u064A\u060C \u0648\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u062B\u0644\u0627\u062B\u0627\u0621 \u0628\u0627\u0644\u0639\u0631\u0628\u064A \u0641\u064A \u0627\u0644\u062B\u0644\u062B \u0627\u0644\u0633\u0641\u0644\u064A.",
      made: "\u062A\u0635\u0648\u064A\u0631 \u0628\u0648\u0631\u062A\u0631\u064A\u0647\u060C \u062E\u0637 \u0639\u0631\u0628\u064A \u0630\u0647\u0628\u064A\u060C \u062A\u062F\u0631\u064A\u062C \u0644\u0648\u0646\u064A \u062F\u0627\u0641\u0626."
    },
    p05: {
      title: "\u0627\u0644\u0645\u062E\u0628\u0632",
      what: "\u0625\u0639\u0644\u0627\u0646 \u0645\u062E\u0628\u0632: \u0643\u0631\u0648\u0627\u0633\u0648\u0646 \u0648\u0641\u0646\u062C\u0627\u0646 \u0642\u0647\u0648\u0629 \u0639\u0644\u0649 \u0637\u0628\u0642 \u062F\u0627\u062E\u0644 \u0625\u0637\u0627\u0631 \u0643\u0631\u064A\u0645\u064A \u0645\u0631\u0633\u0648\u0645\u060C \u0648\u0633\u0637\u0631 \u0627\u0644\u0637\u0644\u0628 \u0648\u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062D\u0644 \u0641\u064A \u0627\u0644\u0623\u0633\u0641\u0644.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0646\u062A\u062C\u060C \u0625\u0637\u0627\u0631 \u0645\u0631\u0633\u0648\u0645\u060C \u0623\u0644\u0648\u0627\u0646 \u0643\u0631\u064A\u0645\u064A \u0648\u0632\u064A\u062A\u064A."
    },
    p06: {
      title: "\u0645\u062D\u0628\u0648 \u0627\u0644\u0643\u062A\u0628",
      what: "\u0628\u0648\u0633\u062A \u0644\u0642\u0627\u0621 \u0644\u0635\u0641\u062D\u0629 \u0623\u0641\u0643\u0627\u0631 \u0633\u0641\u0631: \u0645\u062A\u062D\u062F\u062B \u0641\u064A \u0645\u0646\u062A\u0635\u0641 \u062C\u0645\u0644\u0629\u060C \u0648\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0645\u0638\u0644\u0651\u0644 \u0639\u0644\u064A\u0647 \u0628\u0627\u0644\u0623\u0635\u0641\u0631.",
      made: "\u0635\u0648\u0631\u0629 \u062D\u062F\u062B\u060C \u062A\u0638\u0644\u064A\u0644 \u0623\u0635\u0641\u0631 \u0645\u0627\u0631\u0643\u0631\u060C \u062E\u0637 \u0639\u0631\u0628\u064A \u0639\u0631\u064A\u0636."
    },
    p07: {
      title: "\u0631\u0648\u0634\u062A\u0629 \u0623\u0633\u0646\u0627\u0646",
      what: "\u0631\u0648\u0634\u062A\u0629 \u0644\u0639\u064A\u0627\u062F\u0629 \u0623\u0633\u0646\u0627\u0646: \u0636\u0631\u0633 \u0645\u0631\u0633\u0648\u0645 \u0628\u062E\u0637 \u0648\u0627\u062D\u062F\u060C \u0648\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0639\u064A\u0627\u062F\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064A \u0648\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u060C \u0648\u0645\u0633\u0627\u062D\u0629 \u0641\u0627\u0636\u064A\u0629 \u0644\u0644\u0643\u062A\u0627\u0628\u0629.",
      made: "\u0631\u0633\u0645 \u0628\u062E\u0637 \u0648\u0627\u062D\u062F\u060C \u0623\u0644\u0648\u0627\u0646 \u0637\u0628\u064A\u0629 \u0641\u0627\u062A\u062D\u0629\u060C \u062E\u0637 \u0639\u0631\u0628\u064A \u0648\u0625\u0646\u062C\u0644\u064A\u0632\u064A.",
      note: "\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0627\u0644\u062A\u0644\u064A\u0641\u0648\u0646 \u0627\u0644\u0644\u064A \u0641\u064A \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0646\u0645\u0627\u0630\u062C \u0645\u0624\u0642\u062A\u0629."
    },
    p08: {
      title: "\u0627\u0644\u0646\u062C\u0645\u0629",
      what: "\u0639\u0645\u0644 \u0643\u0631\u064A\u0633\u0645\u0627\u0633: \u0627\u0644\u0646\u062C\u0645\u0629 \u0641\u0648\u0642 \u0628\u064A\u062A \u0644\u062D\u0645 \u0648\u062B\u0644\u0627\u062B \u0631\u0639\u0627\u0629 \u0639\u0644\u0649 \u0627\u0644\u062D\u0627\u0641\u0629\u060C \u0645\u0628\u0646\u064A \u0645\u0646 \u0635\u0648\u0631 \u0644\u064A\u0644 \u0645\u062A\u0631\u0627\u0643\u0628\u0629.",
      made: "\u0635\u0648\u0631 \u0644\u064A\u0644 \u0645\u062A\u0631\u0627\u0643\u0628\u0629\u060C \u0648\u0647\u062C \u0646\u062C\u0645\u0629\u060C \u0623\u0641\u0642 \u0645\u0631\u0633\u0648\u0645."
    },
    p09: {
      title: "\u0627\u0644\u062A\u062C\u062F\u064A\u062F",
      what: "\u0628\u0648\u0633\u062A\u0631 \u0643\u0646\u064A\u0633\u0629 \u0644\u0645\u0648\u0633\u0645 \u0627\u0644\u062A\u062C\u062F\u064A\u062F: \u0645\u0627\u0631 \u062C\u0631\u062C\u0633 \u0639\u0644\u0649 \u0627\u0644\u062D\u0635\u0627\u0646 \u0641\u0648\u0642 \u0627\u0644\u0645\u0635\u0644\u064A\u0646\u060C \u0648\u062F\u062E\u0627\u0646 \u0648\u0630\u0647\u0628\u064A \u0641\u064A \u0627\u0644\u0646\u0635.",
      made: "\u062A\u0631\u0643\u064A\u0628 \u0645\u0646 \u0623\u064A\u0642\u0648\u0646\u0629 \u0645\u0631\u0633\u0648\u0645\u0629 \u0648\u062F\u062E\u0627\u0646 \u0648\u062E\u0637 \u0639\u0631\u0628\u064A \u0645\u0630\u0647\u0651\u0628."
    },
    p10: {
      title: "\u0627\u0644\u0641\u0627\u0646\u0648\u0633",
      what: "\u0628\u0648\u0633\u062A \u0643\u0648\u0644\u0643\u0634\u0646 \u0631\u0645\u0636\u0627\u0646: \u0633\u064A\u062F\u0629 \u0628\u0639\u0628\u0627\u064A\u0629 \u0645\u0627\u0633\u0643\u0629 \u0641\u0627\u0646\u0648\u0633 \u0639\u0644\u0649 \u062E\u0644\u0641\u064A\u0629 \u0631\u0645\u0644\u064A\u0629\u060C \u0648\u062E\u0637 \u0633\u064A\u0631\u064A\u0641 \u0646\u0627\u0639\u0645 \u0639\u0644\u0649 \u0627\u0644\u064A\u0645\u064A\u0646.",
      made: "\u0635\u0648\u0631\u0629 \u0627\u0633\u062A\u0648\u062F\u064A\u0648\u060C \u0636\u0648\u0621 \u0641\u0627\u0646\u0648\u0633\u060C \u0623\u0644\u0648\u0627\u0646 \u0631\u0645\u0644\u064A\u0629."
    },
    p11: {
      title: "\u0625\u064A\u0641\u0627 \u0645\u0627\u0631\u064A\u0627",
      what: "\u0628\u0648\u0633\u062A \u062A\u0631\u062D\u064A\u0628 \u0644\u0635\u0641\u062D\u0629 \u0641\u0631\u064A\u0642: \u0643\u0644\u0645\u0629 TEAM \u0628\u062D\u062C\u0645 \u0643\u0628\u064A\u0631 \u0639\u0644\u0649 \u0648\u0631\u0642 \u0645\u0631\u0628\u0639\u0627\u062A \u062E\u0644\u0641 \u0628\u0631\u0648\u0627\u0632 \u0635\u0648\u0631\u0629 \u0645\u0627\u064A\u0644\u060C \u0648\u0639\u0644\u0627\u0645\u0627\u062A \u0628\u0631\u062A\u0642\u0627\u0644\u064A \u0628\u062A\u0631\u0628\u0637 \u0627\u0644\u0627\u062A\u0646\u064A\u0646.",
      made: "\u0648\u0631\u0642 \u0645\u0631\u0628\u0639\u0627\u062A\u060C \u062E\u0637 \u0639\u0631\u064A\u0636 \u0643\u0628\u064A\u0631\u060C \u0644\u0645\u0633\u0627\u062A \u0628\u0631\u062A\u0642\u0627\u0644\u064A."
    },
    p12: {
      title: "\u0627\u0644\u0639\u0627\u0635\u0645\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629",
      what: "\u0625\u0639\u0644\u0627\u0646 \u0639\u0642\u0627\u0631\u064A \u0644\u0643\u0648\u0645\u0628\u0627\u0648\u0646\u062F \u0641\u064A \u0627\u0644\u0639\u0627\u0635\u0645\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629: \u0627\u0644\u0628\u0631\u062C \u062F\u0627\u062E\u0644 \u062F\u0627\u064A\u0631\u0629 \u0635\u0641\u0631\u0627\u0621 \u0641\u0648\u0642 \u0642\u0627\u0626\u0645\u0629 \u0645\u0648\u0627\u0635\u0641\u0627\u062A \u0627\u0644\u0648\u062D\u062F\u0627\u062A \u0648\u0634\u0631\u0648\u0637 \u0627\u0644\u0633\u062F\u0627\u062F.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0639\u0645\u0627\u0631\u064A\u0629\u060C \u062F\u0627\u064A\u0631\u0629 \u0635\u0641\u0631\u0627\u0621\u060C \u0642\u0627\u0626\u0645\u0629 \u0645\u0648\u0627\u0635\u0641\u0627\u062A \u0628\u0627\u0644\u0639\u0631\u0628\u064A.",
      note: "\u0631\u0642\u0645 \u0627\u0644\u062A\u0644\u064A\u0641\u0648\u0646 \u0627\u0644\u0644\u064A \u0641\u064A \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0646\u0645\u0648\u0630\u062C \u0645\u0624\u0642\u062A."
    },
    p13: {
      title: "\u0627\u0644\u0643\u0648\u0644\u0643\u0634\u0646",
      what: "\u0635\u0641\u062D\u0629 \u0625\u062F\u064A\u062A\u0648\u0631\u064A\u0627\u0644: \u0645\u0648\u062F\u064A\u0644 \u0628\u0627\u0644\u0623\u0633\u0648\u062F \u0645\u0642\u0635\u0648\u0635\u0629 \u0639\u0644\u0649 \u0628\u0627\u0646\u0644\u0627\u062A \u0645\u062A\u0632\u062D\u0632\u062D\u0629\u060C \u0648\u0627\u0644\u0633\u0639\u0631 \u0628\u062D\u062C\u0645 \u0643\u0628\u064A\u0631 \u0643\u0639\u0646\u0635\u0631 \u0623\u0633\u0627\u0633\u064A.",
      made: "\u0635\u0648\u0631 \u0627\u0633\u062A\u0648\u062F\u064A\u0648\u060C \u0634\u0628\u0643\u0629 \u0628\u0627\u0646\u0644\u0627\u062A\u060C \u062A\u0627\u062C \u0633\u0639\u0631 \u0623\u062D\u0645\u0631."
    },
    p14: {
      title: "\u0633\u062A\u0627\u064A\u0644 \u0623\u0631\u0642\u0649",
      what: "\u0628\u0648\u0633\u062A \u062A\u062E\u0641\u064A\u0636\u0627\u062A: \u0631\u0628\u0639 \u0627\u0644\u062B\u0645\u0646 \u0639\u0644\u0649 \u0645\u062C\u0645\u0648\u0639\u0629 \u0646\u0633\u0627\u0626\u064A\u0629\u060C \u0648\u0627\u0644\u0645\u0648\u062F\u064A\u0644 \u0628\u0628\u0644\u064A\u0632\u0631 \u0643\u0631\u064A\u0645\u064A \u0641\u0648\u0642 \u0634\u0631\u064A\u0637 \u0645\u0646 \u0627\u0644\u0642\u0637\u0639 \u0627\u0644\u0645\u0639\u0631\u0648\u0636\u0629.",
      made: "\u0635\u0648\u0631\u062A\u064A\u0646\u060C \u062E\u0644\u0641\u064A\u0629 \u0628\u064A\u062C\u060C \u0638\u0644 \u0646\u0627\u0639\u0645 \u0644\u0644\u0646\u0635."
    },
    p15: {
      title: "\u0644\u0648\u0643 \u0628\u0648\u0643",
      what: "\u063A\u0644\u0627\u0641 \u0644\u0648\u0643 \u0628\u0648\u0643 \u0628\u0644\u0648\u0646 \u0646\u0628\u064A\u062A\u064A: \u0645\u0648\u062F\u064A\u0644 \u0642\u0627\u0639\u062F\u0629\u060C \u0648\u062A\u0644\u0627\u062A \u0635\u0648\u0631 \u0635\u063A\u064A\u0631\u0629\u060C \u0648\u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0645\u0631\u0635\u0648\u0635\u0629 \u0639\u0644\u0649 \u0627\u0644\u064A\u0645\u064A\u0646.",
      made: "\u062A\u0644\u0627\u062A \u0635\u0648\u0631 \u0627\u0633\u062A\u0648\u062F\u064A\u0648\u060C \u062E\u0644\u0641\u064A\u0629 \u0646\u0628\u064A\u062A\u064A\u060C \u0639\u0646\u0648\u0627\u0646 \u0633\u064A\u0631\u064A\u0641."
    },
    p16: {
      title: "\u0631\u062C\u0627\u0644\u064A \u062C\u062F\u064A\u062F",
      what: "\u0628\u0648\u0633\u062A \u0645\u0644\u0627\u0628\u0633 \u0631\u062C\u0627\u0644\u064A: NEW MEN \u0645\u0643\u062A\u0648\u0628\u0629 \u0631\u0623\u0633\u064A\u064B\u0627 \u0639\u0644\u0649 \u0627\u0644\u062D\u0627\u0641\u0629 \u0627\u0644\u0634\u0645\u0627\u0644 \u062C\u0646\u0628 \u0645\u0648\u062F\u064A\u0644 \u0628\u0627\u0644\u062C\u064A\u0646\u0632\u060C \u0648\u0632\u0631\u0627\u0631 \u0627\u0644\u0645\u062A\u062C\u0631 \u062A\u062D\u062A\u0647.",
      made: "\u062E\u0637 \u0631\u0623\u0633\u064A\u060C \u062E\u0644\u0641\u064A\u0629 \u0643\u0631\u064A\u0645\u064A\u060C \u0635\u0648\u0631\u0629 \u0627\u0633\u062A\u0648\u062F\u064A\u0648."
    },
    p17: {
      title: "\u0633\u062A\u064A\u0646 \u0641\u064A \u0627\u0644\u0645\u064A\u0629",
      what: "\u0625\u0639\u0644\u0627\u0646 \u0645\u062C\u0648\u0647\u0631\u0627\u062A: \u062E\u0648\u0627\u062A\u0645 \u0648\u0633\u0644\u0627\u0633\u0644 \u0645\u0635\u0648\u0651\u0631\u0629 \u0642\u0631\u064A\u0628\u060C \u0648\u062E\u0635\u0645 \u0666\u0660\u066A \u0628\u062E\u0637 \u0633\u064A\u0631\u064A\u0641 \u0639\u0644\u0649 \u062E\u0644\u0641\u064A\u0629 \u0648\u0631\u062F\u064A\u0629 \u0641\u0627\u062A\u062D\u0629.",
      made: "\u062A\u0635\u0648\u064A\u0631 \u0645\u062C\u0648\u0647\u0631\u0627\u062A \u0645\u0627\u0643\u0631\u0648\u060C \u0623\u0644\u0648\u0627\u0646 \u0648\u0631\u062F\u064A\u0629\u060C \u0623\u0631\u0642\u0627\u0645 \u0633\u064A\u0631\u064A\u0641."
    },
    p18: {
      title: "\u0643\u0631\u0646\u0634",
      what: "\u0625\u0639\u0644\u0627\u0646 \u0628\u0631\u062C\u0631 \u0639\u0644\u0649 \u062E\u0644\u0641\u064A\u0629 \u0628\u0631\u062A\u0642\u0627\u0644\u064A: \u0627\u0644\u0633\u0627\u0646\u062F\u0648\u064A\u062A\u0634 \u0628\u062D\u062C\u0645 \u0643\u0628\u064A\u0631\u060C \u0648\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0645\u0642\u0631\u0645\u0646\u0634 \u0648\u0645\u0648\u0648\u0648\u0635 \u0645\u0644\u062A\u0641 \u062D\u0648\u0627\u0644\u064A\u0647.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0646\u062A\u062C \u0645\u0642\u0635\u0648\u0635\u0629\u060C \u062E\u0644\u0641\u064A\u0629 \u0628\u0631\u062A\u0642\u0627\u0644\u064A\u060C \u062E\u0637 \u0639\u0631\u0628\u064A \u0639\u0631\u064A\u0636.",
      note: "\u0631\u0642\u0645 \u0627\u0644\u062A\u0644\u064A\u0641\u0648\u0646 \u0627\u0644\u0644\u064A \u0641\u064A \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0646\u0645\u0648\u0630\u062C \u0645\u0624\u0642\u062A."
    },
    p19: {
      title: "\u0639\u0637\u0631 \u0627\u0644\u0634\u062A\u0627\u0621",
      what: "\u0628\u0648\u0633\u062A \u0639\u0637\u0631 \u0644\u0644\u064A\u0648\u0645 \u0627\u0644\u0648\u0637\u0646\u064A \u0627\u0644\u0633\u0639\u0648\u062F\u064A: \u0632\u062C\u0627\u062C\u0629 \u0648\u0627\u0642\u0641\u0629 \u0639\u0644\u0649 \u062D\u062C\u0631 \u0628\u0625\u0636\u0627\u0621\u0629 \u062E\u0636\u0631\u0627\u0621\u060C \u0648\u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u0639\u0631\u0628\u064A \u0635\u063A\u064A\u0631 \u062C\u0627\u0646\u0628\u0647\u0627.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0646\u062A\u062C\u060C \u0625\u0636\u0627\u0621\u0629 \u062C\u0644 \u062E\u0636\u0631\u0627\u0621\u060C \u062E\u0637 \u0639\u0631\u0628\u064A."
    },
    p20: {
      title: "\u0628\u0631\u062C\u0631\u0646\u0627",
      what: "\u0628\u0648\u0633\u062A \u0628\u0631\u062C\u0631 \u062A\u0627\u0646\u064A \u0628\u062A\u062F\u0631\u0651\u062C \u0628\u0646\u0641\u0633\u062C\u064A \u0644\u0628\u0631\u062A\u0642\u0627\u0644\u064A: \u0627\u0644\u0633\u0627\u0646\u062F\u0648\u064A\u062A\u0634 \u0645\u0642\u0635\u0648\u0635\u060C \u0648\u062A\u0627\u062C \u0643\u0631\u0627\u0646\u0634\u064A \u0641\u0648\u0642\u0647\u060C \u0648\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0641\u0631\u0639 \u0641\u064A \u0627\u0644\u0623\u0633\u0641\u0644.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0646\u062A\u062C \u0645\u0642\u0635\u0648\u0635\u0629\u060C \u062E\u0644\u0641\u064A\u0629 \u0645\u062A\u062F\u0631\u062C\u0629\u060C \u062E\u0637 \u0639\u0631\u0628\u064A.",
      note: "\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0627\u0644\u062A\u0644\u064A\u0641\u0648\u0646 \u0646\u0645\u0627\u0630\u062C \u0645\u0624\u0642\u062A\u0629."
    },
    p21: {
      title: "\u0643\u0631\u0646\u0634 \u0628\u0631\u062C\u0631",
      what: "\u0628\u0648\u0633\u062A \u0628\u0631\u062C\u0631 \u0639\u0644\u0649 \u062E\u0644\u0641\u064A\u0629 \u0633\u0648\u062F\u0627\u0621\u060C \u0648\u0627\u0644\u0633\u0627\u0646\u062F\u0648\u064A\u062A\u0634 \u0645\u0642\u0635\u0648\u0635 \u0628\u062D\u062C\u0645 \u0643\u0628\u064A\u0631.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0646\u062A\u062C \u0645\u0642\u0635\u0648\u0635\u0629\u060C \u062E\u0644\u0641\u064A\u0629 \u0633\u0648\u062F\u0627\u0621\u060C \u062E\u0637 \u0639\u0631\u0628\u064A \u0639\u0631\u064A\u0636."
    },
    p22: {
      title: "\u064A\u0648\u0645 \u0627\u0644\u0642\u0647\u0648\u0629",
      what: "\u0628\u0648\u0633\u062A \u064A\u0648\u0645 \u0627\u0644\u0642\u0647\u0648\u0629: \u0627\u0644\u0625\u0637\u0627\u0631 \u0645\u0644\u064A\u0627\u0646 \u062D\u0628\u0648\u0628 \u0645\u062D\u0645\u0651\u0635\u0629\u060C \u0648\u0641\u0646\u062C\u0627\u0646 \u0645\u0646 \u0641\u0648\u0642\u060C \u0648\u062E\u0637 \u0633\u0643\u0631\u064A\u0628\u062A \u0641\u064A \u0627\u0644\u0646\u0635 \u0648\u0632\u0631\u0627\u0631 \u0637\u0644\u0628 \u062A\u062D\u062A\u0647.",
      made: "\u062E\u0644\u0641\u064A\u0629 \u062D\u0628\u0648\u0628\u060C \u0641\u0646\u062C\u0627\u0646 \u0645\u0646 \u0641\u0648\u0642\u060C \u062E\u0637 \u0633\u0643\u0631\u064A\u0628\u062A."
    },
    p23: {
      title: "\u062D\u062F\u0627\u0634\u0631 \u062D\u062F\u0627\u0634\u0631",
      what: "\u0628\u0648\u0633\u062A \u062A\u062E\u0641\u064A\u0636\u0627\u062A \u0661\u0661.\u0661\u0661: \u0643\u0631\u0648\u0627\u0633\u0648\u0646 \u0645\u062D\u0634\u064A \u0639\u0644\u0649 \u0637\u0628\u0642 \u0623\u0628\u064A\u0636\u060C \u0648\u0627\u0644\u062A\u0627\u0631\u064A\u062E \u0628\u062D\u062C\u0645 \u0643\u0628\u064A\u0631 \u0628\u0631\u062A\u0642\u0627\u0644\u064A \u0641\u0648\u0642\u0647\u060C \u0648\u062F\u0627\u064A\u0631\u0629 \u062E\u0635\u0645 \u0648\u0632\u0631\u0627\u0631 \u0634\u0631\u0627\u0621 \u062A\u062D\u062A\u0647.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0646\u062A\u062C\u060C \u062E\u0644\u0641\u064A\u0629 \u0643\u0631\u064A\u0645\u064A\u060C \u0623\u0631\u0642\u0627\u0645 \u0628\u0631\u062A\u0642\u0627\u0644\u064A."
    },
    p24: {
      title: "\u0639\u0631\u0628\u064A\u0629 \u0645\u0644\u064A\u0627\u0646\u0629",
      what: "\u0628\u0648\u0633\u062A \u062A\u062E\u0641\u064A\u0636\u0627\u062A \u062A\u062C\u0645\u064A\u0644: \u0639\u0631\u0628\u0629 \u062A\u0633\u0648\u0651\u0642 \u0645\u0644\u064A\u0627\u0646\u0629 \u0645\u0646\u062A\u062C\u0627\u062A \u0639\u0644\u0649 \u062E\u0644\u0641\u064A\u0629 \u0643\u0631\u064A\u0645\u064A\u060C \u0648\u0633\u062A\u064A\u0643\u0631 \u062E\u0635\u0648\u0645\u0627\u062A \u0641\u0648\u0642 \u064A\u0645\u064A\u0646\u060C \u0648\u0633\u0637\u0631 \u0627\u0644\u0634\u0631\u0627\u0621 \u062A\u062D\u062A\u0647.",
      made: "\u0635\u0648\u0631\u0629 \u0645\u0646\u062A\u062C \u0645\u0642\u0635\u0648\u0635\u0629\u060C \u0633\u062A\u064A\u0643\u0631 \u0646\u062C\u0648\u0645\u060C \u0623\u0644\u0648\u0627\u0646 \u0643\u0631\u064A\u0645\u064A."
    },
    p25: {
      title: "\u0643\u0648\u0644\u0643\u0634\u0646 \u062C\u062F\u064A\u062F",
      what: "\u0628\u0648\u0633\u062A \u0645\u062C\u0645\u0648\u0639\u0629: \u0645\u0648\u062F\u064A\u0644 \u0642\u0627\u0639\u062F\u0629 \u0628\u0644\u0628\u0633 \u0628\u064A\u062A\u064A \u0628\u064A\u062C \u062F\u0627\u062E\u0644 \u0625\u0637\u0627\u0631 \u0630\u0647\u0628\u064A \u0631\u0641\u064A\u0639\u060C \u0648\u0633\u0637\u0631 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0641\u064A \u0627\u0644\u0646\u0635 \u0641\u0648\u0642\u0647\u0627.",
      made: "\u0635\u0648\u0631\u0629 \u0627\u0633\u062A\u0648\u062F\u064A\u0648\u060C \u0625\u0637\u0627\u0631 \u0630\u0647\u0628\u064A \u0631\u0641\u064A\u0639\u060C \u0623\u0644\u0648\u0627\u0646 \u0631\u0645\u0644\u064A\u0629."
    },
    p26: {
      title: "\u0646\u0635 \u0627\u0644\u062B\u0645\u0646",
      what: "\u0639\u0631\u0636 \u0645\u062C\u0648\u0647\u0631\u0627\u062A: \u0628\u0627\u0646\u0644\u064A\u0646 \u0645\u0646\u062A\u062C\u060C \u0633\u0627\u0639\u0629 \u0648\u0625\u0633\u0648\u0631\u0629\u060C \u0639\u0644\u0649 \u0643\u0631\u064A\u0645\u064A \u0648\u062E\u0635\u0645 \u0665\u0660\u066A \u0628\u062E\u0637 \u0633\u064A\u0631\u064A\u0641 \u062E\u0641\u064A\u0641.",
      made: "\u0635\u0648\u0631\u062A\u064A\u0646 \u0645\u0646\u062A\u062C\u060C \u062E\u0644\u0641\u064A\u0629 \u0643\u0631\u064A\u0645\u064A\u060C \u0623\u0631\u0642\u0627\u0645 \u0633\u064A\u0631\u064A\u0641."
    },
    p27: {
      title: "\u0644\u0627\u0646\u064A\u0627\u0631\u062F",
      what: "\u0645\u0648\u0643 \u0623\u0628 \u0644\u0634\u0631\u0643\u0629 \u0643\u0631\u0648\u062A: \u062D\u0632\u0627\u0645 \u0628\u0631\u062A\u0642\u0627\u0644\u064A \u0648\u0628\u062F\u062C \u0641\u064A \u0627\u0644\u0646\u0635\u060C \u0648\u0631\u0633\u0645 \u0645\u0648\u062C\u0629 \u0623\u0632\u0631\u0642 \u0639\u0644\u0649 \u0627\u0644\u062D\u0627\u0641\u0629 \u0627\u0644\u0633\u0641\u0644\u064A\u0629.",
      made: "\u0645\u0648\u0643 \u0623\u0628 \u0645\u0646\u062A\u062C\u060C \u0628\u0631\u062A\u0642\u0627\u0644\u064A \u0648\u0623\u0632\u0631\u0642\u060C \u062A\u0635\u0645\u064A\u0645 \u0627\u0644\u0628\u062F\u062C.",
      note: "\u0627\u0633\u0645 \u0627\u0644\u0628\u0631\u0627\u0646\u062F \u0627\u0644\u0644\u064A \u0641\u064A \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0646\u0645\u0648\u0630\u062C \u0645\u0624\u0642\u062A."
    },
    p28: {
      title: "\u0628\u0637\u0631\u064A\u0631\u0643\u064A\u0646",
      what: "\u0628\u0648\u0633\u062A\u0631 \u0643\u0646\u064A\u0633\u0629: \u0628\u0637\u0631\u064A\u0631\u0643\u064A\u0646 \u0628\u0645\u0644\u0627\u0628\u0633 \u0628\u064A\u0636\u0627\u0621 \u0648\u0630\u0647\u0628\u064A\u0629 \u062E\u0644\u0641 \u0643\u062A\u0627\u0628 \u0645\u0641\u062A\u0648\u062D\u060C \u0648\u0643\u0623\u0633 \u0648\u0623\u0648\u0627\u0646\u064A \u0632\u064A\u062A \u0645\u0636\u0627\u0621\u0629 \u0628\u0627\u0644\u0630\u0647\u0628\u064A\u060C \u0648\u0639\u0646\u0627\u0648\u064A\u0646 \u0639\u0631\u0628\u064A\u0629 \u0641\u0648\u0642.",
      made: "\u062A\u0631\u0643\u064A\u0628 \u0635\u0648\u0631\u060C \u0636\u0648\u0621 \u0630\u0647\u0628\u064A\u060C \u0645\u0644\u0645\u0633 \u0645\u0631\u0633\u0648\u0645."
    },
    p29: {
      title: "\u0627\u0644\u0646\u0627\u0633\u062E",
      what: "\u0628\u0648\u0633\u062A\u0631 \u0643\u0646\u064A\u0633\u0629 \u062A\u0627\u0646\u064A: \u0642\u062F\u064A\u0633 \u0634\u064A\u062E \u0628\u064A\u0643\u062A\u0628 \u0639\u0644\u0649 \u0645\u0643\u062A\u0628 \u0628\u0646\u0648\u0631 \u0644\u0645\u0628\u0629\u060C \u0648\u0625\u064A\u062F \u0637\u0627\u0644\u0639\u0629 \u0645\u0646 \u0627\u0644\u0636\u0644\u0645\u0629 \u0641\u064A \u0627\u0644\u0623\u0633\u0641\u0644\u060C \u0648\u0639\u0646\u0627\u0648\u064A\u0646 \u0639\u0631\u0628\u064A\u0629 \u0630\u0647\u0628\u064A\u0629.",
      made: "\u062A\u0631\u0643\u064A\u0628 \u0635\u0648\u0631\u060C \u0636\u0648\u0621 \u0646\u0627\u0631\u060C \u0645\u0644\u0645\u0633 \u0645\u0631\u0633\u0648\u0645."
    },
    p30: {
      title: "\u062A\u062E\u0631\u0651\u062C",
      what: "\u0628\u0648\u0633\u062A \u062A\u062E\u0631\u0651\u062C \u0644\u0645\u062F\u0631\u0633\u0629: \u0635\u0648\u0631\u0629 \u0641\u0635\u0644 \u0623\u0637\u0641\u0627\u0644 \u0628\u0627\u0644\u0642\u0628\u0639\u0627\u062A \u0648\u0627\u0644\u0623\u0631\u0648\u0627\u0628 \u062C\u0646\u0628 \u0628\u0627\u0646\u0644 \u0643\u062D\u0644\u064A \u0641\u064A\u0647 \u0627\u0644\u062A\u0647\u0646\u0626\u0629 \u0628\u0627\u0644\u0630\u0647\u0628\u064A.",
      made: "\u0635\u0648\u0631\u0629 \u062D\u062F\u062B\u060C \u0628\u0627\u0646\u0644 \u0643\u062D\u0644\u064A\u060C \u062E\u0637 \u0639\u0631\u0628\u064A \u0630\u0647\u0628\u064A."
    },
    p31: {
      title: "\u0628\u0639\u062F",
      what: "\u0646\u0645\u0648\u0630\u062C \u0631\u064A\u062A\u0648\u0634\u060C \u0628\u0639\u062F: \u0648\u0627\u062C\u0647\u0629 \u0643\u0646\u064A\u0633\u0629 \u0645\u0646\u0638\u0651\u0641\u0629\u060C \u0648\u0627\u0644\u0633\u0645\u0627\u0621 \u0645\u062A\u0648\u0627\u0632\u0646\u0629\u060C \u0648\u0627\u0644\u0645\u064A\u062F\u0627\u0646 \u0641\u0627\u0636\u064A\u060C \u0648\u0645\u0643\u062A\u0648\u0628 \u0641\u0648\u0642\u0647\u0627 \xAB\u0628\u0639\u062F\xBB.",
      made: "\u0631\u064A\u062A\u0648\u0634 \u0635\u0648\u0631\u060C \u062A\u0648\u0627\u0632\u0646 \u0644\u0648\u0646\u064A\u060C \u0634\u064A\u0644 \u0639\u0646\u0627\u0635\u0631."
    },
    p32: {
      title: "\u0642\u0628\u0644",
      what: "\u0646\u0641\u0633 \u0627\u0644\u0643\u0627\u062F\u0631 \u0642\u0628\u0644 \u0627\u0644\u0631\u064A\u062A\u0648\u0634: \u0625\u0636\u0627\u0621\u0629 \u0645\u0633\u0637\u0651\u062D\u0629\u060C \u0648\u0639\u0631\u0628\u064A\u0629 \u0648\u0627\u0642\u0641\u0629 \u0641\u064A \u0627\u0644\u0645\u064A\u062F\u0627\u0646\u060C \u0648\u0633\u0645\u0627\u0621 \u0628\u0627\u0647\u062A\u0629. \u0645\u0639\u0631\u0648\u0636 \u062C\u0646\u0628 \xAB\u0628\u0639\u062F\xBB.",
      made: "\u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0623\u0635\u0644\u064A\u0629\u060C \u0628\u062F\u0648\u0646 \u062A\u0639\u062F\u064A\u0644."
    },
    p33: {
      title: "\u0644\u064A\u0644\u0629 \u0627\u0644\u0642\u062A\u0627\u0644",
      what: "\u0625\u0639\u0644\u0627\u0646 \u062C\u064A\u0645: \u0643\u0648\u062A\u0634 \u0645\u0627\u0633\u0643 \u0643\u0627\u0631\u062A \u0628\u0631\u0642\u0645\u0647 \u0641\u064A \u062C\u064A\u0645 \u0645\u0636\u0627\u0621 \u0628\u0646\u0641\u0633\u062C\u064A\u060C \u0648\u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u0639\u0631\u0628\u064A \u0646\u064A\u0648\u0646 \u0641\u064A \u0627\u0644\u0623\u0633\u0641\u0644.",
      made: "\u0635\u0648\u0631\u0629 \u062D\u062F\u062B\u060C \u0625\u0636\u0627\u0621\u0629 \u062C\u0644 \u0628\u0646\u0641\u0633\u062C\u064A\u060C \u062E\u0637 \u0646\u064A\u0648\u0646."
    },
    p34: {
      title: "\u0623\u0628 \u0648\u0627\u0628\u0646\u0647",
      what: "\u0628\u0648\u0633\u062A\u0631 \u0645\u0624\u062A\u0645\u0631: \u0623\u0628 \u0634\u0627\u064A\u0644 \u0637\u0641\u0644\u0647 \u0641\u064A \u0646\u0648\u0631 \u062F\u0627\u0641\u064A\u060C \u0648\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A \u0630\u0647\u0628\u064A \u0641\u0648\u0642\u0647\u0645\u060C \u0648\u062C\u062F\u0648\u0644 \u0627\u0644\u0641\u0639\u0627\u0644\u064A\u0629 \u0641\u064A \u0627\u0644\u0623\u0633\u0641\u0644.",
      made: "\u062A\u0635\u0648\u064A\u0631 \u0628\u0648\u0631\u062A\u0631\u064A\u0647\u060C \u062E\u0637 \u0630\u0647\u0628\u064A\u060C \u0628\u0644\u0648\u0643 \u062A\u0641\u0627\u0635\u064A\u0644 \u0635\u063A\u064A\u0631."
    },
    p35: {
      title: "\u062A\u0633\u0639\u0629 \u0648\u062A\u0633\u0639\u064A\u0646",
      what: "\u0639\u0645\u0644 \u0625\u0646\u062C\u064A\u0644\u064A: \u0627\u0644\u0631\u0642\u0645 \u0669\u0669 \u0628\u0631\u062A\u0642\u0627\u0644\u064A \u0639\u0644\u0649 \u062F\u062E\u0627\u0646\u060C \u0648\u0634\u062E\u0635\u064A\u0629 \u0635\u063A\u064A\u0631\u0629 \u0645\u0639\u0644\u0651\u0642\u0629 \u0645\u0646 \u0622\u062E\u0631 \u0631\u0642\u0645\u060C \u0648\u0627\u0644\u0622\u064A\u0629 \u062A\u062D\u062A\u0647.",
      made: "\u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0647\u064A \u0627\u0644\u0645\u0648\u0636\u0648\u0639\u060C \u0645\u0644\u0645\u0633 \u062F\u062E\u0627\u0646\u060C \u0622\u064A\u0629 \u0628\u062E\u0637 \u0633\u064A\u0631\u064A\u0641."
    },
    p36: {
      title: "\u0643\u0646\u064A\u0633\u0629 \u0628\u0627\u0644\u0642\u0645\u0631",
      what: "\u0646\u0633\u062E\u0629 \u0644\u064A\u0644\u064A\u0629 \u0645\u0646 \u0627\u0644\u0643\u0646\u064A\u0633\u0629: \u0628\u0631\u062C \u0627\u0644\u062C\u0631\u0633 \u062A\u062D\u062A \u0642\u0645\u0631 \u0643\u0627\u0645\u0644\u060C \u0648\u0627\u0644\u0645\u0628\u0646\u0649 \u0645\u0646\u0639\u0643\u0633 \u0641\u064A \u0627\u0644\u0623\u0631\u0636 \u0627\u0644\u0645\u0628\u0644\u0648\u0644\u0629.",
      made: "\u062A\u0631\u0643\u064A\u0628: \u0633\u0645\u0627 \u0644\u064A\u0644\u060C \u0642\u0645\u0631\u060C \u0627\u0646\u0639\u0643\u0627\u0633 \u0639\u0644\u0649 \u0623\u0631\u0636 \u0645\u0628\u0644\u0648\u0644\u0629."
    }
  };
  var tagAr = {
    Identity: "\u0647\u0648\u064A\u0629",
    Social: "\u0633\u0648\u0634\u064A\u0627\u0644",
    Fashion: "\u0623\u0632\u064A\u0627\u0621",
    Campaign: "\u062D\u0645\u0644\u0629",
    Print: "\u0645\u0637\u0628\u0648\u0639\u0627\u062A",
    Seasonal: "\u0645\u0648\u0633\u0645\u064A",
    Product: "\u0645\u0646\u062A\u062C",
    Retouch: "\u0631\u064A\u062A\u0648\u0634"
  };
  function formatAr(format) {
    return format.replace(/Square/i, "\u0645\u0631\u0628\u0639").replace(/Story/i, "\u0633\u062A\u0648\u0631\u064A").replace(/Post/i, "\u0628\u0648\u0633\u062A").replace(/(\d):(\d)/g, (_m, a, b) => `${toArabicDigits(a)}:${toArabicDigits(b)}`);
  }
  function toArabicDigits(value) {
    return String(value).replace(/[0-9]/g, (d) => "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[Number(d)]);
  }

  // src/copy.ts
  var copy = {
    en: {
      dir: "ltr",
      navWork: "Work",
      navAbout: "About",
      navVideo: "Video",
      navProcess: "Process",
      navContact: "Contact",
      field: "Graphic design \xB7 Motion",
      langSwitch: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
      eyebrow: "GRAPHIC DESIGNER \xB7 MOTION \xB7 VIDEO",
      heroName: "thomas designs",
      heroLine: "I make the poster, then make it move.",
      ctaWork: "VIEW MY WORK",
      ctaWhats: "WHATSAPP",
      scroll: "Scroll",
      aboutKicker: "01 \u2014 About",
      aboutTitle: "What I actually do",
      aboutLede: "In plain words, for anyone who does not work in design.",
      aboutP1: "I design posters, ads and brand graphics, and then I animate them. If you need one image that stops someone scrolling, or a short video that explains a product, that is the whole job.",
      aboutP2: "Every project starts with what you are selling and who you are selling it to. I design the frame first. If it has to move, I animate that same frame instead of starting again, which is why the video looks like the poster.",
      aboutP3: "I work online from Egypt, in Arabic and English. You get the files you will actually use: the post, the story, the print file, and the video cut to each platform\u2019s size.",
      factBased: "Based",
      factWorking: "Working",
      factStarted: "Started",
      factLanguages: "Languages",
      factBasedValue: "Qanater El Khayreya, Egypt",
      factWorkingValue: "Online, worldwide",
      factStartedValue: "At fourteen, on a phone",
      factLanguagesValue: "Arabic, English",
      clipsKicker: "Short clips",
      clipsTitle: "Things I made that move",
      clipsNote: "Tap any clip to hear it. Each one is under a minute and was cut by me, start to finish.",
      soundOn: "Sound on",
      soundOff: "Sound off",
      archiveKicker: "02 \u2014 Work",
      archiveWord: "ARCHIVE",
      archiveTitle: "Every poster I have finished",
      archiveLede: "Each one is shown as its own world: one colour, the poster centred, and the page re-skins itself as you move. Read what it is beside it, then ask me about it in one tap.",
      archiveNote: "No order to them: this is every poster I have finished, in the order the files came in. Drag, use the arrows, or the left and right keys.",
      ask: "ASK ABOUT THIS ONE",
      ofLabel: "of",
      prev: "Previous poster",
      next: "Next poster",
      size: "Size",
      ratio: "Ratio",
      madeFrom: "Made from",
      toolsKicker: "Tools",
      toolsTitle: "What I work in",
      toolsNote: "The same set on every project, so a poster and its video are made by the same hands.",
      motionKicker: "03 \u2014 Video",
      motionTitle: "Video gets its own room",
      motionBody: "Six cuts, all mine, from the first frame to the last export. Tap one to hear it. The showreel comes after these.",
      motionNote: "The posters are stills. A still cannot show you a cut, so this is the moving half of the same work.",
      slots: [
        { number: "01", name: "Showreel 2026", detail: "Two minutes, the best of six years." },
        { number: "02", name: "Product film", detail: "A fragrance, cut for vertical." },
        { number: "03", name: "Social cutdown", detail: "Thirty seconds from a longer edit." },
        { number: "04", name: "Logo sting", detail: "Three seconds, sound included." }
      ],
      requestKicker: "04 \u2014 Request",
      requestTitle: "Tell me what you want to pay",
      requestBody: "Pick the kind of work, how long you can wait, and the price you have in mind. The message writes itself and opens in WhatsApp, so nothing is sent until you press send there.",
      kindLabel: "Kind of work",
      kinds: ["A poster", "A set of posts", "A campaign", "Video editing", "A showreel"],
      waitLabel: "When you need it",
      waits: ["Three days", "A week", "Two weeks", "Not urgent"],
      priceLabel: "What you want to pay",
      pricePlaceholder: "Your number, in any currency",
      nameLabel: "Your name or brand",
      namePlaceholder: "Who I am talking to",
      noteLabel: "Anything I should know",
      notePlaceholder: "Sizes, deadline, references",
      requestCta: "OPEN WHATSAPP",
      requestHint: "The message opens ready to send. Nothing goes out until you press send.",
      copyMessage: "COPY THE MESSAGE",
      noWhatsApp: "No WhatsApp? Copy the message above and send it however you like \u2014 email, Telegram, or a message to a friend who has it. Nothing is lost.",
      messageCopied: "Message copied",
      fromLabel: "from",
      payLabel: "How you can pay",
      payNote: "The transfer and the brief travel together: send both on WhatsApp and the work starts the same day.",
      notSet: "Not set yet",
      numberCopied: "Number copied",
      copyNumber: "Copy the number",
      sendTitle: "What to send me",
      sendItems: ["What you are selling, in one sentence", "Who has to stop and look at it", "Any photos, logos or files you already have", "The size you post in, or I will pick it"],
      nextTitle: "What happens next",
      nextItems: ["I reply with a price and a date", "You pay half to start", "I send one still to approve", "Then the rest, and the files"],
      contactKicker: "05 \u2014 Contact",
      contactTitle: "Say hello",
      contactBody: "WhatsApp is the fastest way to reach me. Send the kind of work and your budget, and I answer with a price and a date.",
      contactCta: "MESSAGE ME ON WHATSAPP",
      footer: "THOMAS \xB7 DESIGNS",
      menuLabel: "Menu",
      closeLabel: "Close",
      themeLight: "Day",
      themeDark: "Night",
      motionFull: "Full motion",
      motionCalm: "Calm motion",
      soundLabel: "Sound",
      langLabel: "Language",
      skipToContent: "Skip to the work",
      introSkip: "Skip",
      introLoading: "Loading the work",
      introReady: "Ready",
      introSound: "Sound on",
      availTitle: "Open for work",
      availBody: "Taking on new projects now. You get a price and a date the same day you ask.",
      availReply: "Most messages get an answer within a few hours.",
      availClock: "Cairo",
      availOpen: "Awake",
      availClosed: "Asleep",
      qrTitle: "Open this page on your phone",
      qrBody: "Point a camera at the code. It opens this same page, on the phone, with nothing to type.",
      qrHint: "The code is drawn inside the page, so it works with no connection while you scan it.",
      shareTitle: "Send this page to someone",
      shareCopy: "Copy the link",
      shareCopied: "Link copied",
      shareSend: "Share",
      shareThis: "Share this poster",
      saveContact: "Save my contact",
      savedToast: "Contact card downloaded",
      printLabel: "Print or save as PDF",
      printHint: "Prints one clean sheet: who I am, what I do, how to reach me.",
      downloadPoster: "Download this poster",
      downloadedToast: "Poster downloaded",
      filterLabel: "Filter",
      filterAll: "All",
      searchLabel: "Search the work",
      searchPlaceholder: "A name, a type, a word",
      clearFilters: "Clear filters",
      noResults: "Nothing matches that. Try another word, or clear the filters.",
      colourLabel: "Colour",
      colourWarm: "Warm",
      colourCool: "Cool",
      colourNeutral: "Neutral",
      colourDark: "Dark",
      shown: "showing",
      viewPoster: "Open the poster full screen",
      closePoster: "Close",
      paletteLabel: "Colours taken from this poster",
      paletteCopy: "Copy",
      hexCopied: "Colour copied",
      linkToPoster: "Copy a link to this poster",
      processKicker: "Process",
      processTitle: "How a job actually runs",
      processBody: "Four steps, the same every time, so you always know what happens next and what I need from you.",
      processSteps: [
        { title: "The brief", body: "You tell me what you are selling and who has to stop and look. A voice note is enough." },
        { title: "The frame", body: "I send one still first: the poster, the ad, the cover. You approve the frame before anything moves." },
        { title: "The motion", body: "The frame you approved becomes the video. Same colours, same type, cut for each platform." },
        { title: "The files", body: "Everything in the sizes you post in, named so you can find them, plus the print file if it goes to paper." }
      ],
      deliverKicker: "Deliverables",
      deliverTitle: "What lands in your hands",
      deliverItems: [
        "The post at the size each platform wants",
        "The story and the reel cut to fit",
        "A print file with bleed, ready for the press",
        "The video, with and without sound"
      ],
      stats: [
        { value: "36", label: "posters on the wall" },
        { value: "6", label: "cuts in the video room" },
        { value: "7", label: "tools, one pair of hands" },
        { value: "2", label: "languages, Arabic and English" }
      ],
      helpTitle: "Keyboard",
      shortcuts: [
        { keys: "\u2190 \u2192", what: "Previous or next poster" },
        { keys: "Esc", what: "Close whatever is open" },
        { keys: "/", what: "Jump to the archive search" },
        { keys: "L", what: "Switch between Arabic and English" },
        { keys: "M", what: "Turn the sound on or off" },
        { keys: "P", what: "Print the one-page sheet" },
        { keys: "T", what: "Open the toolkit" },
        { keys: "?", what: "This list" }
      ]
    },
    ar: {
      dir: "rtl",
      navWork: "\u0627\u0644\u0634\u063A\u0644",
      navAbout: "\u0639\u0646\u064A",
      navVideo: "\u0641\u064A\u062F\u064A\u0648",
      navProcess: "\u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u0634\u063A\u0644",
      navContact: "\u0643\u0644\u0651\u0645\u0646\u064A",
      field: "\u062A\u0635\u0645\u064A\u0645 \u062C\u0631\u0627\u0641\u064A\u0643 \xB7 \u0645\u0648\u0634\u0646",
      langSwitch: "English",
      eyebrow: "\u0645\u0635\u0645\u0645 \u062C\u0631\u0627\u0641\u064A\u0643 \xB7 \u0645\u0648\u0634\u0646 \xB7 \u0641\u064A\u062F\u064A\u0648",
      heroName: "\u062A\u0648\u0645\u0627\u0633",
      heroLine: "\u0623\u0635\u0645\u0651\u0645 \u0627\u0644\u0628\u0648\u0633\u062A\u0631\u060C \u0648\u0628\u0639\u062F\u064A\u0646 \u0623\u062E\u0644\u0651\u064A\u0647 \u064A\u062A\u062D\u0631\u0651\u0643.",
      ctaWork: "\u0634\u0648\u0641 \u0634\u063A\u0644\u064A",
      ctaWhats: "\u0648\u0627\u062A\u0633\u0627\u0628",
      scroll: "\u0627\u0646\u0632\u0644",
      aboutKicker: "\u0660\u0661 \u2014 \u0639\u0646\u064A",
      aboutTitle: "\u0628\u0639\u0645\u0644 \u0625\u064A\u0647 \u0628\u0627\u0644\u0638\u0628\u0637",
      aboutLede: "\u0628\u0643\u0644\u0627\u0645 \u0628\u0633\u064A\u0637\u060C \u0644\u0623\u064A \u062D\u062F \u0645\u0634 \u0634\u063A\u0627\u0644 \u0641\u064A \u0627\u0644\u062A\u0635\u0645\u064A\u0645.",
      aboutP1: "\u0623\u0635\u0645\u0651\u0645 \u0628\u0648\u0633\u062A\u0631\u0627\u062A \u0648\u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0648\u062C\u0631\u0627\u0641\u064A\u0643 \u0644\u0644\u0628\u0631\u0627\u0646\u062F\u0627\u062A\u060C \u0648\u0628\u0639\u062F\u064A\u0646 \u0623\u062D\u0631\u0651\u0643\u0647\u0627. \u0644\u0648 \u0645\u062D\u062A\u0627\u062C \u0635\u0648\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u062A\u0648\u0642\u0651\u0641 \u062D\u062F \u0648\u0647\u0648 \u0628\u064A\u0639\u0645\u0644 \u0633\u0643\u0631\u0648\u0644\u060C \u0623\u0648 \u0641\u064A\u062F\u064A\u0648 \u0642\u0635\u064A\u0631 \u064A\u0634\u0631\u062D \u0645\u0646\u062A\u062C\u060C \u0641\u062F\u0647 \u0634\u063A\u0644\u064A \u0628\u0627\u0644\u0638\u0628\u0637.",
      aboutP2: "\u0643\u0644 \u0634\u063A\u0644 \u0628\u064A\u0628\u062F\u0623 \u0645\u0646 \u0627\u0644\u062D\u0627\u062C\u0629 \u0627\u0644\u0644\u064A \u0628\u062A\u0628\u064A\u0639\u0647\u0627 \u0648\u0645\u064A\u0646 \u0627\u0644\u0644\u064A \u0628\u062A\u0643\u0644\u0651\u0645\u0647. \u0623\u0646\u0627 \u0628\u0631\u0633\u0645 \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0627\u0644\u0623\u0648\u0644\u060C \u0648\u0644\u0648 \u0645\u062D\u062A\u0627\u062C \u064A\u062A\u062D\u0631\u0651\u0643 \u0628\u062D\u0631\u0651\u0643 \u0646\u0641\u0633 \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0628\u062F\u0644 \u0645\u0627 \u0623\u0628\u062F\u0623 \u0645\u0646 \u0627\u0644\u0623\u0648\u0644\u060C \u0648\u0639\u0634\u0627\u0646 \u0643\u062F\u0647 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0628\u064A\u0637\u0644\u0639 \u0634\u0628\u0647 \u0627\u0644\u0628\u0648\u0633\u062A\u0631.",
      aboutP3: "\u0628\u0634\u062A\u063A\u0644 \u0623\u0648\u0646\u0644\u0627\u064A\u0646 \u0645\u0646 \u0645\u0635\u0631\u060C \u0628\u0627\u0644\u0639\u0631\u0628\u064A \u0648\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A. \u0648\u0628\u062A\u0633\u0644\u0651\u0645 \u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0644\u064A \u0647\u062A\u0633\u062A\u062E\u062F\u0645\u0647\u0627 \u0641\u0639\u0644\u0627\u064B: \u0627\u0644\u0628\u0648\u0633\u062A\u060C \u0627\u0644\u0633\u062A\u0648\u0631\u064A\u060C \u0645\u0644\u0641 \u0627\u0644\u0637\u0628\u0627\u0639\u0629\u060C \u0648\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0628\u0645\u0642\u0627\u0633 \u0643\u0644 \u0645\u0646\u0635\u0629.",
      factBased: "\u0645\u0643\u0627\u0646\u064A",
      factWorking: "\u0628\u0634\u062A\u063A\u0644",
      factStarted: "\u0628\u062F\u0623\u062A",
      factLanguages: "\u0627\u0644\u0644\u063A\u0627\u062A",
      factBasedValue: "\u0642\u0646\u0627\u0637\u0631 \u0627\u0644\u062E\u064A\u0631\u064A\u0629\u060C \u0645\u0635\u0631",
      factWorkingValue: "\u0623\u0648\u0646\u0644\u0627\u064A\u0646\u060C \u0644\u0623\u064A \u0645\u0643\u0627\u0646",
      factStartedValue: "\u0639\u0646\u062F \u0623\u0631\u0628\u0639\u062A\u0627\u0634\u0631 \u0633\u0646\u0629\u060C \u0639\u0644\u0649 \u0645\u0648\u0628\u0627\u064A\u0644",
      factLanguagesValue: "\u0639\u0631\u0628\u064A\u060C \u0625\u0646\u062C\u0644\u064A\u0632\u064A",
      clipsKicker: "\u0643\u0644\u064A\u0628\u0627\u062A \u0642\u0635\u064A\u0631\u0629",
      clipsTitle: "\u062D\u0627\u062C\u0627\u062A \u0645\u0646\u064A \u0628\u062A\u062A\u062D\u0631\u0651\u0643",
      clipsNote: "\u062F\u0648\u0633 \u0639\u0644\u0649 \u0623\u064A \u0643\u0644\u064A\u0628 \u062A\u0633\u0645\u0639\u0647. \u0643\u0644 \u0648\u0627\u062D\u062F \u0623\u0642\u0644 \u0645\u0646 \u062F\u0642\u064A\u0642\u0629\u060C \u0648\u0645\u062A\u0639\u0645\u0644 \u0645\u0646 \u0623\u0648\u0644 \u0644\u0622\u062E\u0631 \u062E\u0637\u0648\u0629 \u0628\u0625\u064A\u062F\u064A.",
      soundOn: "\u0627\u0644\u0635\u0648\u062A \u0634\u063A\u0627\u0644",
      soundOff: "\u0627\u0644\u0635\u0648\u062A \u0645\u0642\u0641\u0648\u0644",
      archiveKicker: "\u0660\u0662 \u2014 \u0627\u0644\u0634\u063A\u0644",
      archiveWord: "\u0623\u0631\u0634\u064A\u0641",
      archiveTitle: "\u0643\u0644 \u0628\u0648\u0633\u062A\u0631 \u062E\u0644\u0651\u0635\u062A\u0647",
      archiveLede: "\u0643\u0644 \u0648\u0627\u062D\u062F \u0645\u0639\u0631\u0648\u0636 \u0643\u0639\u0627\u0644\u0645 \u0644\u0648\u062D\u062F\u0647: \u0644\u0648\u0646 \u0648\u0627\u062D\u062F\u060C \u0648\u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0641\u064A \u0627\u0644\u0646\u0635\u060C \u0648\u0627\u0644\u0635\u0641\u062D\u0629 \u0628\u062A\u062A\u063A\u064A\u0651\u0631 \u0644\u0648\u0646\u0647\u0627 \u0645\u0639 \u0643\u0644 \u062D\u0631\u0643\u0629. \u0627\u0642\u0631\u0627 \u0647\u0648 \u0625\u064A\u0647 \u062C\u0646\u0628\u0647\u060C \u0648\u0627\u0633\u0623\u0644\u0646\u064A \u0639\u0646\u0647 \u0628\u062F\u0648\u0633\u0629 \u0648\u0627\u062D\u062F\u0629.",
      archiveNote: "\u0645\u0641\u064A\u0634 \u062A\u0631\u062A\u064A\u0628 \u0628\u064A\u0646\u0647\u0645: \u062F\u064A \u0643\u0644 \u0627\u0644\u0628\u0648\u0633\u062A\u0631\u0627\u062A \u0627\u0644\u0644\u064A \u062E\u0644\u0651\u0635\u062A\u0647\u0627\u060C \u0628\u062A\u0631\u062A\u064A\u0628 \u0648\u0635\u0648\u0644 \u0627\u0644\u0645\u0644\u0641\u0627\u062A. \u0627\u0633\u062D\u0628\u060C \u0623\u0648 \u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0623\u0633\u0647\u0645\u060C \u0623\u0648 \u0632\u0631\u0627\u0631 \u0627\u0644\u0643\u064A\u0628\u0648\u0631\u062F \u064A\u0645\u064A\u0646 \u0648\u0634\u0645\u0627\u0644.",
      ask: "\u0627\u0633\u0623\u0644 \u0639\u0646 \u062F\u0647",
      ofLabel: "\u0645\u0646",
      prev: "\u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0627\u0644\u0644\u064A \u0642\u0628\u0644\u0647",
      next: "\u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0627\u0644\u0644\u064A \u0628\u0639\u062F\u0647",
      size: "\u0627\u0644\u0645\u0642\u0627\u0633",
      ratio: "\u0627\u0644\u0646\u0633\u0628\u0629",
      madeFrom: "\u0645\u0639\u0645\u0648\u0644 \u0645\u0646",
      toolsKicker: "\u0623\u062F\u0648\u0627\u062A\u064A",
      toolsTitle: "\u0628\u0634\u062A\u063A\u0644 \u0628\u0625\u064A\u0647",
      toolsNote: "\u0646\u0641\u0633 \u0627\u0644\u0623\u062F\u0648\u0627\u062A \u0641\u064A \u0643\u0644 \u0645\u0634\u0631\u0648\u0639\u060C \u0639\u0634\u0627\u0646 \u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0648\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u064A\u0637\u0644\u0639\u0648\u0627 \u0645\u0646 \u0646\u0641\u0633 \u0627\u0644\u0625\u064A\u062F.",
      motionKicker: "\u0660\u0663 \u2014 \u0641\u064A\u062F\u064A\u0648",
      motionTitle: "\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0644\u064A\u0647 \u0623\u0648\u0636\u0629 \u0644\u0648\u062D\u062F\u0647",
      motionBody: "\u0633\u062A\u0629 \u0643\u0644\u064A\u0628\u0627\u062A\u060C \u0643\u0644\u0647\u0645 \u0634\u063A\u0644\u064A\u060C \u0645\u0646 \u0623\u0648\u0644 \u0641\u0631\u064A\u0645 \u0644\u0622\u062E\u0631 \u062A\u0635\u062F\u064A\u0631. \u062F\u0648\u0633 \u0639\u0644\u0649 \u0623\u064A \u0648\u0627\u062D\u062F \u062A\u0633\u0645\u0639\u0647. \u0627\u0644\u0631\u064A\u0644 \u0647\u064A\u062C\u064A \u0628\u0639\u062F\u0647\u0645.",
      motionNote: "\u0627\u0644\u0628\u0648\u0633\u062A\u0631\u0627\u062A \u0635\u0648\u0631 \u062B\u0627\u0628\u062A\u0629. \u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u062B\u0627\u0628\u062A\u0629 \u0645\u0634 \u0647\u062A\u0648\u0631\u064A\u0643 \u0645\u0648\u0646\u062A\u0627\u062C\u060C \u0641\u062F\u0647 \u0627\u0644\u0646\u0635 \u0627\u0644\u0645\u062A\u062D\u0631\u0643 \u0645\u0646 \u0646\u0641\u0633 \u0627\u0644\u0634\u063A\u0644.",
      slots: [
        { number: "\u0660\u0661", name: "\u0634\u0648\u0631\u064A\u0644 \u0662\u0660\u0662\u0666", detail: "\u062F\u0642\u064A\u0642\u062A\u064A\u0646\u060C \u0623\u062D\u0633\u0646 \u062D\u0627\u062C\u0629 \u0641\u064A \u0633\u062A \u0633\u0646\u064A\u0646." },
        { number: "\u0660\u0662", name: "\u0641\u064A\u0644\u0645 \u0645\u0646\u062A\u062C", detail: "\u0639\u0637\u0631\u060C \u0645\u062A\u0642\u0637\u0651\u0639 \u0644\u0644\u0633\u062A\u0648\u0631\u064A." },
        { number: "\u0660\u0663", name: "\u0643\u0627\u062A \u062F\u0627\u0648\u0646 \u0633\u0648\u0634\u064A\u0627\u0644", detail: "\u062A\u0644\u0627\u062A\u064A\u0646 \u062B\u0627\u0646\u064A\u0629 \u0645\u0646 \u0645\u0648\u0646\u062A\u0627\u062C \u0623\u0637\u0648\u0644." },
        { number: "\u0660\u0664", name: "\u0644\u0648\u062C\u0648 \u0633\u062A\u064A\u0646\u062C", detail: "\u062A\u0644\u0627\u062A \u062B\u0648\u0627\u0646\u064A\u060C \u0628\u0627\u0644\u0635\u0648\u062A." }
      ],
      requestKicker: "\u0660\u0664 \u2014 \u0627\u0644\u0637\u0644\u0628",
      requestTitle: "\u0642\u0648\u0644 \u0644\u064A \u0639\u0627\u064A\u0632 \u062A\u062F\u0641\u0639 \u0643\u0627\u0645",
      requestBody: "\u0627\u062E\u062A\u0627\u0631 \u0646\u0648\u0639 \u0627\u0644\u0634\u063A\u0644\u060C \u0648\u0627\u0644\u0645\u062F\u0629 \u0627\u0644\u0644\u064A \u062A\u0642\u062F\u0631 \u062A\u0633\u062A\u0646\u0649\u060C \u0648\u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0644\u064A \u0641\u064A \u062F\u0645\u0627\u063A\u0643. \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0628\u062A\u062A\u0643\u062A\u0628 \u0644\u0648\u062D\u062F\u0647\u0627 \u0648\u062A\u0641\u062A\u062D \u0641\u064A \u0648\u0627\u062A\u0633\u0627\u0628\u060C \u0641\u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u0628\u062A\u062A\u0628\u0639\u062A \u063A\u064A\u0631 \u0644\u0645\u0627 \u062A\u062F\u0648\u0633 \u0625\u0631\u0633\u0627\u0644 \u0647\u0646\u0627\u0643.",
      kindLabel: "\u0646\u0648\u0639 \u0627\u0644\u0634\u063A\u0644",
      kinds: ["\u0628\u0648\u0633\u062A\u0631", "\u0645\u062C\u0645\u0648\u0639\u0629 \u0628\u0648\u0633\u062A\u0627\u062A", "\u062D\u0645\u0644\u0629 \u0643\u0627\u0645\u0644\u0629", "\u0645\u0648\u0646\u062A\u0627\u062C \u0641\u064A\u062F\u064A\u0648", "\u0634\u0648\u0631\u064A\u0644"],
      waitLabel: "\u0645\u062D\u062A\u0627\u062C\u0647 \u0627\u0645\u062A\u0649",
      waits: ["\u062A\u0644\u0627\u062A \u0623\u064A\u0627\u0645", "\u0623\u0633\u0628\u0648\u0639", "\u0623\u0633\u0628\u0648\u0639\u064A\u0646", "\u0645\u0634 \u0645\u0633\u062A\u0639\u062C\u0644"],
      priceLabel: "\u0639\u0627\u064A\u0632 \u062A\u062F\u0641\u0639 \u0643\u0627\u0645",
      pricePlaceholder: "\u0627\u0644\u0631\u0642\u0645 \u0627\u0644\u0644\u064A \u0641\u064A \u062F\u0645\u0627\u063A\u0643\u060C \u0628\u0623\u064A \u0639\u0645\u0644\u0629",
      nameLabel: "\u0627\u0633\u0645\u0643 \u0623\u0648 \u0627\u0644\u0628\u0631\u0627\u0646\u062F",
      namePlaceholder: "\u0628\u062A\u0643\u0644\u0645 \u0645\u064A\u0646",
      noteLabel: "\u0623\u064A \u062D\u0627\u062C\u0629 \u0623\u0639\u0631\u0641\u0647\u0627",
      notePlaceholder: "\u0627\u0644\u0645\u0642\u0627\u0633\u0627\u062A\u060C \u0627\u0644\u0645\u064A\u0639\u0627\u062F\u060C \u0623\u0645\u062B\u0644\u0629",
      requestCta: "\u0627\u0641\u062A\u062D \u0648\u0627\u062A\u0633\u0627\u0628",
      requestHint: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0628\u062A\u0641\u062A\u062D \u062C\u0627\u0647\u0632\u0629. \u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u0628\u062A\u062A\u0628\u0639\u062A \u063A\u064A\u0631 \u0644\u0645\u0627 \u062A\u062F\u0648\u0633 \u0625\u0631\u0633\u0627\u0644.",
      copyMessage: "\u0627\u0646\u0633\u062E \u0627\u0644\u0631\u0633\u0627\u0644\u0629",
      noWhatsApp: "\u0645\u0641\u064A\u0634 \u0648\u0627\u062A\u0633\u0627\u0628\u061F \u0627\u0646\u0633\u062E \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u0644\u064A \u0641\u0648\u0642 \u0648\u0627\u0628\u0639\u062A\u0647\u0627 \u0628\u0627\u0644\u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u0644\u064A \u062A\u0631\u064A\u062D\u0643 \u2014 \u0625\u064A\u0645\u064A\u0644 \u0623\u0648 \u062A\u0644\u064A\u062C\u0631\u0627\u0645 \u0623\u0648 \u0644\u062D\u062F \u0639\u0646\u062F\u0647 \u0648\u0627\u062A\u0633\u0627\u0628. \u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u0628\u062A\u0636\u064A\u0639.",
      messageCopied: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u062A\u0646\u0633\u062E\u062A",
      fromLabel: "\u0628\u064A\u0628\u062F\u0623 \u0645\u0646",
      payLabel: "\u062A\u0642\u062F\u0631 \u062A\u062F\u0641\u0639 \u0625\u0632\u0627\u064A",
      payNote: "\u0627\u0644\u062A\u062D\u0648\u064A\u0644 \u0648\u0627\u0644\u062A\u0641\u0627\u0635\u064A\u0644 \u0628\u064A\u0645\u0634\u0648\u0627 \u0645\u0639 \u0628\u0639\u0636: \u0627\u0628\u0639\u062A\u0647\u0645 \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628 \u0648\u0627\u0644\u0634\u063A\u0644 \u064A\u0628\u062F\u0623 \u0641\u064A \u0646\u0641\u0633 \u0627\u0644\u064A\u0648\u0645.",
      notSet: "\u0644\u0633\u0647 \u0645\u0634 \u0645\u062A\u0638\u0628\u0651\u0637",
      numberCopied: "\u0627\u0644\u0631\u0642\u0645 \u0627\u062A\u0646\u0633\u062E",
      copyNumber: "\u0627\u0646\u0633\u062E \u0627\u0644\u0631\u0642\u0645",
      sendTitle: "\u0627\u0628\u0639\u062A\u0644\u064A \u0625\u064A\u0647",
      sendItems: ["\u0628\u062A\u0628\u064A\u0639 \u0625\u064A\u0647\u060C \u0641\u064A \u062C\u0645\u0644\u0629 \u0648\u0627\u062D\u062F\u0629", "\u0645\u064A\u0646 \u0627\u0644\u0645\u0641\u0631\u0648\u0636 \u064A\u0642\u0641 \u0648\u064A\u0628\u0635", "\u0623\u064A \u0635\u0648\u0631 \u0623\u0648 \u0644\u0648\u062C\u0648 \u0623\u0648 \u0645\u0644\u0641\u0627\u062A \u0639\u0646\u062F\u0643", "\u0627\u0644\u0645\u0642\u0627\u0633 \u0627\u0644\u0644\u064A \u0628\u062A\u0646\u0632\u0644 \u0628\u064A\u0647\u060C \u0623\u0648 \u0623\u0646\u0627 \u0623\u062E\u062A\u0627\u0631"],
      nextTitle: "\u0628\u064A\u062D\u0635\u0644 \u0625\u064A\u0647 \u0628\u0639\u062F \u0643\u062F\u0647",
      nextItems: ["\u0628\u0631\u062F \u0639\u0644\u064A\u0643 \u0628\u0633\u0639\u0631 \u0648\u0645\u064A\u0639\u0627\u062F", "\u062A\u062F\u0641\u0639 \u0646\u0635 \u0627\u0644\u0645\u0628\u0644\u063A \u0639\u0634\u0627\u0646 \u0646\u0628\u062F\u0623", "\u0628\u0628\u0639\u062A\u0644\u0643 \u0635\u0648\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u062A\u0648\u0627\u0641\u0642 \u0639\u0644\u064A\u0647\u0627", "\u0648\u0628\u0639\u062F\u0647\u0627 \u0627\u0644\u0628\u0627\u0642\u064A \u0648\u0627\u0644\u0645\u0644\u0641\u0627\u062A"],
      contactKicker: "\u0660\u0665 \u2014 \u0643\u0644\u0651\u0645\u0646\u064A",
      contactTitle: "\u0642\u0648\u0644 \u0644\u064A \u0623\u0647\u0644\u0627\u064B",
      contactBody: "\u0627\u0644\u0648\u0627\u062A\u0633\u0627\u0628 \u0623\u0633\u0631\u0639 \u0637\u0631\u064A\u0642\u0629 \u062A\u0648\u0635\u0644\u0646\u064A. \u0627\u0628\u0639\u062A \u0646\u0648\u0639 \u0627\u0644\u0634\u063A\u0644 \u0648\u0627\u0644\u0645\u064A\u0632\u0627\u0646\u064A\u0629\u060C \u0648\u0623\u0631\u062F \u0639\u0644\u064A\u0643 \u0628\u0633\u0639\u0631 \u0648\u0645\u064A\u0639\u0627\u062F.",
      contactCta: "\u0643\u0644\u0651\u0645\u0646\u064A \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628",
      footer: "\u062A\u0648\u0645\u0627\u0633 \xB7 \u062F\u064A\u0632\u0627\u064A\u0646\u0632",
      menuLabel: "\u0627\u0644\u0642\u0627\u0626\u0645\u0629",
      closeLabel: "\u0627\u0642\u0641\u0644",
      themeLight: "\u0646\u0647\u0627\u0631\u064A",
      themeDark: "\u0644\u064A\u0644\u064A",
      motionFull: "\u062D\u0631\u0643\u0629 \u0643\u0627\u0645\u0644\u0629",
      motionCalm: "\u062D\u0631\u0643\u0629 \u0647\u0627\u062F\u064A\u0629",
      soundLabel: "\u0627\u0644\u0635\u0648\u062A",
      langLabel: "\u0627\u0644\u0644\u063A\u0629",
      skipToContent: "\u0631\u0648\u062D \u0639\u0644\u0649 \u0627\u0644\u0634\u063A\u0644",
      introSkip: "\u0639\u062F\u0651\u064A",
      introLoading: "\u0628\u062D\u0645\u0651\u0644 \u0627\u0644\u0634\u063A\u0644",
      introReady: "\u062C\u0627\u0647\u0632",
      introSound: "\u0627\u0644\u0635\u0648\u062A \u0634\u063A\u0627\u0644",
      availTitle: "\u0645\u062A\u0627\u062D \u0644\u0644\u0634\u063A\u0644",
      availBody: "\u0628\u0633\u062A\u0642\u0628\u0644 \u0645\u0634\u0627\u0631\u064A\u0639 \u062C\u062F\u064A\u062F\u0629 \u062F\u0644\u0648\u0642\u062A\u064A. \u0648\u0628\u062A\u0628\u0639\u062A\u0644\u0643 \u0627\u0644\u0633\u0639\u0631 \u0648\u0627\u0644\u0645\u064A\u0639\u0627\u062F \u0641\u064A \u0646\u0641\u0633 \u064A\u0648\u0645 \u0627\u0644\u0633\u0624\u0627\u0644.",
      availReply: "\u0623\u063A\u0644\u0628 \u0627\u0644\u0631\u0633\u0627\u064A\u0644 \u0628\u062A\u0627\u062E\u062F \u0631\u062F \u0641\u064A \u0643\u0627\u0645 \u0633\u0627\u0639\u0629.",
      availClock: "\u0627\u0644\u0642\u0627\u0647\u0631\u0629",
      availOpen: "\u0635\u0627\u062D\u064A",
      availClosed: "\u0646\u0627\u064A\u0645",
      qrTitle: "\u0627\u0641\u062A\u062D \u0627\u0644\u0635\u0641\u062D\u0629 \u0639\u0644\u0649 \u0645\u0648\u0628\u0627\u064A\u0644\u0643",
      qrBody: "\u0635\u0648\u0651\u0628 \u0643\u0627\u0645\u064A\u0631\u0627 \u0627\u0644\u0645\u0648\u0628\u0627\u064A\u0644 \u0639\u0644\u0649 \u0627\u0644\u0643\u0648\u062F. \u0647\u062A\u0641\u062A\u062D \u0646\u0641\u0633 \u0627\u0644\u0635\u0641\u062D\u0629 \u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0628\u0627\u064A\u0644 \u0645\u0646 \u063A\u064A\u0631 \u0645\u0627 \u062A\u0643\u062A\u0628 \u062D\u0627\u062C\u0629.",
      qrHint: "\u0627\u0644\u0643\u0648\u062F \u0645\u0631\u0633\u0648\u0645 \u062C\u0648\u0647 \u0627\u0644\u0635\u0641\u062D\u0629 \u0646\u0641\u0633\u0647\u0627\u060C \u0641\u0628\u064A\u0634\u062A\u063A\u0644 \u0645\u0646 \u063A\u064A\u0631 \u0646\u062A \u0648\u0642\u062A \u0627\u0644\u0645\u0633\u062D.",
      shareTitle: "\u0627\u0628\u0639\u062A \u0627\u0644\u0635\u0641\u062D\u0629 \u0644\u062D\u062F",
      shareCopy: "\u0627\u0646\u0633\u062E \u0627\u0644\u0644\u064A\u0646\u0643",
      shareCopied: "\u0627\u0644\u0644\u064A\u0646\u0643 \u0627\u062A\u0646\u0633\u062E",
      shareSend: "\u0634\u064A\u0631",
      shareThis: "\u0634\u064A\u0631 \u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u062F\u0647",
      saveContact: "\u0627\u062D\u0641\u0638 \u0631\u0642\u0645\u064A",
      savedToast: "\u0627\u0644\u0643\u0648\u0646\u062A\u0643\u062A \u0646\u0632\u0644 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643",
      printLabel: "\u0627\u0637\u0628\u0639 \u0623\u0648 \u0627\u0639\u0645\u0644 PDF",
      printHint: "\u0628\u064A\u062A\u0637\u0628\u0639 \u0641\u064A \u0648\u0631\u0642\u0629 \u0648\u0627\u062D\u062F\u0629: \u0623\u0646\u0627 \u0645\u064A\u0646\u060C \u0628\u0639\u0645\u0644 \u0625\u064A\u0647\u060C \u0648\u0628\u062A\u0648\u0635\u0644\u0646\u064A \u0625\u0632\u0627\u064A.",
      downloadPoster: "\u0646\u0632\u0651\u0644 \u0627\u0644\u0628\u0648\u0633\u062A\u0631",
      downloadedToast: "\u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0646\u0632\u0644",
      filterLabel: "\u0641\u0644\u062A\u0631",
      filterAll: "\u0627\u0644\u0643\u0644",
      searchLabel: "\u062F\u0648\u0651\u0631 \u0641\u064A \u0627\u0644\u0634\u063A\u0644",
      searchPlaceholder: "\u0627\u0633\u0645\u060C \u0646\u0648\u0639\u060C \u0623\u0648 \u0643\u0644\u0645\u0629",
      clearFilters: "\u0634\u064A\u0644 \u0627\u0644\u0641\u0644\u0627\u062A\u0631",
      noResults: "\u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u0628\u0627\u0644\u0627\u0633\u0645 \u062F\u0647. \u062C\u0631\u0651\u0628 \u0643\u0644\u0645\u0629 \u062A\u0627\u0646\u064A\u0629\u060C \u0623\u0648 \u0634\u064A\u0644 \u0627\u0644\u0641\u0644\u0627\u062A\u0631.",
      colourLabel: "\u0627\u0644\u0644\u0648\u0646",
      colourWarm: "\u062F\u0627\u0641\u064A",
      colourCool: "\u0628\u0627\u0631\u062F",
      colourNeutral: "\u0645\u062D\u0627\u064A\u062F",
      colourDark: "\u063A\u0627\u0645\u0642",
      shown: "\u0638\u0627\u0647\u0631",
      viewPoster: "\u0627\u0641\u062A\u062D \u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0643\u0628\u064A\u0631",
      closePoster: "\u0627\u0642\u0641\u0644",
      paletteLabel: "\u0623\u0644\u0648\u0627\u0646 \u0645\u062A\u0627\u062E\u062F\u0629 \u0645\u0646 \u0627\u0644\u0628\u0648\u0633\u062A\u0631",
      paletteCopy: "\u0627\u0646\u0633\u062E",
      hexCopied: "\u0627\u0644\u0644\u0648\u0646 \u0627\u062A\u0646\u0633\u062E",
      linkToPoster: "\u0627\u0646\u0633\u062E \u0644\u064A\u0646\u0643 \u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u062F\u0647",
      processKicker: "\u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u0634\u063A\u0644",
      processTitle: "\u0627\u0644\u0634\u063A\u0644 \u0628\u064A\u0645\u0634\u064A \u0625\u0632\u0627\u064A",
      processBody: "\u0623\u0631\u0628\u0639 \u062E\u0637\u0648\u0627\u062A\u060C \u0646\u0641\u0633 \u0627\u0644\u062A\u0631\u062A\u064A\u0628 \u0643\u0644 \u0645\u0631\u0629\u060C \u0639\u0634\u0627\u0646 \u062A\u0639\u0631\u0641 \u0625\u064A\u0647 \u0627\u0644\u0644\u064A \u062C\u0627\u064A \u0648\u0625\u064A\u0647 \u0627\u0644\u0644\u064A \u0623\u0646\u0627 \u0645\u062D\u062A\u0627\u062C\u0647 \u0645\u0646\u0643.",
      processSteps: [
        { title: "\u0627\u0644\u0643\u0644\u0627\u0645", body: "\u0628\u062A\u0642\u0648\u0644 \u0644\u064A \u0628\u062A\u0628\u064A\u0639 \u0625\u064A\u0647 \u0648\u0645\u064A\u0646 \u0627\u0644\u0645\u0641\u0631\u0648\u0636 \u064A\u0642\u0641 \u0648\u064A\u0628\u0635. \u0641\u0648\u064A\u0633 \u0646\u0648\u062A \u0643\u0641\u0627\u064A\u0629." },
        { title: "\u0627\u0644\u0641\u0631\u064A\u0645", body: "\u0628\u0628\u0639\u062A\u0644\u0643 \u0635\u0648\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0627\u0644\u0623\u0648\u0644: \u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0623\u0648 \u0627\u0644\u0625\u0639\u0644\u0627\u0646 \u0623\u0648 \u0627\u0644\u063A\u0644\u0627\u0641. \u062A\u0648\u0627\u0641\u0642 \u0639\u0644\u0649 \u0627\u0644\u0641\u0631\u064A\u0645 \u0642\u0628\u0644 \u0623\u064A \u062D\u0631\u0643\u0629." },
        { title: "\u0627\u0644\u062D\u0631\u0643\u0629", body: "\u0627\u0644\u0641\u0631\u064A\u0645 \u0627\u0644\u0644\u064A \u0648\u0627\u0641\u0642\u062A \u0639\u0644\u064A\u0647 \u0628\u064A\u062A\u062D\u0648\u0651\u0644 \u0641\u064A\u062F\u064A\u0648. \u0646\u0641\u0633 \u0627\u0644\u0623\u0644\u0648\u0627\u0646 \u0648\u0646\u0641\u0633 \u0627\u0644\u062E\u0637\u060C \u0648\u0645\u062A\u0642\u0637\u0651\u0639 \u0644\u0643\u0644 \u0645\u0646\u0635\u0629." },
        { title: "\u0627\u0644\u0645\u0644\u0641\u0627\u062A", body: "\u0643\u0644 \u062D\u0627\u062C\u0629 \u0628\u0627\u0644\u0645\u0642\u0627\u0633\u0627\u062A \u0627\u0644\u0644\u064A \u0628\u062A\u0646\u0632\u0644 \u0628\u064A\u0647\u0627\u060C \u0645\u0633\u0645\u0651\u0627\u0629 \u0639\u0634\u0627\u0646 \u062A\u0644\u0627\u0642\u064A\u0647\u0627\u060C \u0648\u0645\u0639\u0627\u0647\u0627 \u0645\u0644\u0641 \u0627\u0644\u0637\u0628\u0627\u0639\u0629 \u0644\u0648 \u0631\u0627\u064A\u062D \u0644\u0644\u0648\u0631\u0642." }
      ],
      deliverKicker: "\u0627\u0644\u062A\u0633\u0644\u064A\u0645",
      deliverTitle: "\u0625\u064A\u0647 \u0627\u0644\u0644\u064A \u0628\u064A\u0648\u0635\u0644\u0643",
      deliverItems: [
        "\u0627\u0644\u0628\u0648\u0633\u062A \u0628\u0627\u0644\u0645\u0642\u0627\u0633 \u0627\u0644\u0644\u064A \u0643\u0644 \u0645\u0646\u0635\u0629 \u0639\u0627\u064A\u0632\u0627\u0647",
        "\u0627\u0644\u0633\u062A\u0648\u0631\u064A \u0648\u0627\u0644\u0631\u064A\u0644 \u0645\u062A\u0642\u0637\u0651\u0639\u064A\u0646 \u0639\u0644\u0649 \u0642\u062F\u0647\u0645",
        "\u0645\u0644\u0641 \u0637\u0628\u0627\u0639\u0629 \u0641\u064A\u0647 \u0647\u0648\u0627\u064A\u0629 \u0632\u064A\u0627\u062F\u0629\u060C \u062C\u0627\u0647\u0632 \u0644\u0644\u0645\u0637\u0628\u0639\u0629",
        "\u0627\u0644\u0641\u064A\u062F\u064A\u0648\u060C \u0628\u0635\u0648\u062A \u0648\u0645\u0646 \u063A\u064A\u0631 \u0635\u0648\u062A"
      ],
      stats: [
        { value: "\u0663\u0666", label: "\u0628\u0648\u0633\u062A\u0631 \u0639\u0644\u0649 \u0627\u0644\u062D\u064A\u0637\u0629" },
        { value: "\u0666", label: "\u0643\u0644\u064A\u0628\u0627\u062A \u0641\u064A \u0623\u0648\u0636\u0629 \u0627\u0644\u0641\u064A\u062F\u064A\u0648" },
        { value: "\u0667", label: "\u0623\u062F\u0648\u0627\u062A\u060C \u0648\u0625\u064A\u062F \u0648\u0627\u062D\u062F\u0629" },
        { value: "\u0662", label: "\u0644\u063A\u062A\u064A\u0646\u060C \u0639\u0631\u0628\u064A \u0648\u0625\u0646\u062C\u0644\u064A\u0632\u064A" }
      ],
      helpTitle: "\u0627\u0644\u0643\u064A\u0628\u0648\u0631\u062F",
      shortcuts: [
        { keys: "\u2190 \u2192", what: "\u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0627\u0644\u0644\u064A \u0642\u0628\u0644\u0647 \u0623\u0648 \u0627\u0644\u0644\u064A \u0628\u0639\u062F\u0647" },
        { keys: "Esc", what: "\u064A\u0642\u0641\u0644 \u0623\u064A \u062D\u0627\u062C\u0629 \u0645\u0641\u062A\u0648\u062D\u0629" },
        { keys: "/", what: "\u064A\u0631\u0648\u062D \u0639\u0644\u0649 \u0628\u062D\u062B \u0627\u0644\u0623\u0631\u0634\u064A\u0641" },
        { keys: "L", what: "\u064A\u0628\u062F\u0651\u0644 \u0628\u064A\u0646 \u0627\u0644\u0639\u0631\u0628\u064A \u0648\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A" },
        { keys: "M", what: "\u064A\u0634\u063A\u0651\u0644 \u0623\u0648 \u064A\u0642\u0641\u0644 \u0627\u0644\u0635\u0648\u062A" },
        { keys: "P", what: "\u064A\u0637\u0628\u0639 \u0648\u0631\u0642\u0629 \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0648\u0627\u062D\u062F\u0629" },
        { keys: "T", what: "\u0627\u0641\u062A\u062D \u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u0623\u062F\u0648\u0627\u062A" },
        { keys: "?", what: "\u0627\u0644\u0642\u0627\u0626\u0645\u0629 \u062F\u064A" }
      ]
    }
  };
  var WHATSAPP = "201279595316";
  function waLink(text) {
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  }

  // src/util.ts
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      document.body.appendChild(area);
      area.select();
      const done = document.execCommand("copy");
      document.body.removeChild(area);
      return done;
    } catch {
      return false;
    }
  }
  function downloadBlob(name, blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 4e3);
  }
  function downloadText(name, text, type = "text/plain;charset=utf-8") {
    downloadBlob(name, new Blob([text], { type }));
  }
  function siteUrl(hash = "") {
    const base = `${window.location.origin}${window.location.pathname}`;
    return hash ? `${base}${hash}` : base;
  }
  function vcard(lang) {
    const url = siteUrl();
    const note2 = lang === "ar" ? "\u0628\u0648\u0633\u062A\u0631\u0627\u062A \u0648\u062C\u0631\u0627\u0641\u064A\u0643 \u0628\u0631\u0627\u0646\u062F\u0627\u062A\u060C \u0648\u0628\u0639\u062F\u0647\u0627 \u0627\u0644\u062D\u0631\u0643\u0629. \u0645\u0646 \u0642\u0646\u0627\u0637\u0631 \u0627\u0644\u062E\u064A\u0631\u064A\u0629\u060C \u0645\u0635\u0631. \u0634\u063A\u0644 \u0623\u0648\u0646\u0644\u0627\u064A\u0646 \u0628\u0627\u0644\u0639\u0631\u0628\u064A \u0648\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A." : "Posters, brand graphics and the edits that move them. Based in Qanater El Khayreya, Egypt, working online in Arabic and English.";
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Thomas;;;;",
      "FN:Thomas",
      "TITLE:Graphic designer and motion editor",
      "TEL;TYPE=CELL:+201279595316",
      `URL:${url}`,
      `NOTE:${note2}`,
      "END:VCARD"
    ];
    return lines.join("\r\n");
  }
  async function shareLink(data) {
    const nav = navigator;
    if (nav.share) {
      try {
        await nav.share(data);
        return "shared";
      } catch {
        return "failed";
      }
    }
    return await copyText(data.url) ? "copied" : "failed";
  }
  var toHex = (r, g, b) => `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
  function samplePoster(src) {
    return new Promise((resolve) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        try {
          const size = 36;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext("2d", { willReadFrequently: true });
          if (!context) {
            resolve(null);
            return;
          }
          context.drawImage(image, 0, 0, size, size);
          const data = context.getImageData(0, 0, size, size).data;
          let r = 0, g = 0, b = 0, weight = 0;
          let br = 0, bg = 0, bb = 0, bweight = 0;
          const buckets = /* @__PURE__ */ new Map();
          for (let i = 0; i < data.length; i += 4) {
            const pr = data[i] / 255, pg = data[i + 1] / 255, pb = data[i + 2] / 255;
            const max = Math.max(pr, pg, pb), min = Math.min(pr, pg, pb);
            const lum = 0.2126 * pr + 0.7152 * pg + 0.0722 * pb;
            const sat = max === 0 ? 0 : (max - min) / max;
            if (lum < 0.04) continue;
            const w = 0.08 + sat * sat * 1.6 + lum * 0.25;
            r += pr * w;
            g += pg * w;
            b += pb * w;
            weight += w;
            if (lum > 0.35 && sat > 0.12) {
              br += pr;
              bg += pg;
              bb += pb;
              bweight += 1;
            }
            const key = `${Math.round(pr * 5)}-${Math.round(pg * 5)}-${Math.round(pb * 5)}`;
            const cell = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0, sat: 0, lum: 0 };
            cell.r += pr;
            cell.g += pg;
            cell.b += pb;
            cell.n += 1;
            cell.sat += sat;
            cell.lum += lum;
            buckets.set(key, cell);
          }
          const useBright = bweight > 4;
          const tr = useBright ? br / bweight : weight ? r / weight : 0.5;
          const tg = useBright ? bg / bweight : weight ? g / weight : 0.5;
          const tb = useBright ? bb / bweight : weight ? b / weight : 0.5;
          const lift = (value) => Math.round(Math.min(1, value * 1.18 + 0.06) * 255);
          const R = lift(tr), G = lift(tg), B = lift(tb);
          const luminance = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
          const swatches = [];
          const ranked = [...buckets.values()].map((cell) => {
            const cr = cell.r / cell.n * 255, cg = cell.g / cell.n * 255, cb = cell.b / cell.n * 255;
            const sat = cell.sat / cell.n;
            const lum = cell.lum / cell.n;
            return { hex: toHex(cr, cg, cb), weight: cell.n * (0.35 + sat * 1.9 + Math.min(lum, 0.85) * 0.5), r: cr, g: cg, b: cb, lum };
          }).sort((a, b2) => b2.weight - a.weight);
          for (const item of ranked) {
            if (swatches.length >= 5) break;
            const tooClose = swatches.some((existing) => {
              const er = parseInt(existing.hex.slice(1, 3), 16), eg = parseInt(existing.hex.slice(3, 5), 16), eb = parseInt(existing.hex.slice(5, 7), 16);
              return Math.abs(er - item.r) + Math.abs(eg - item.g) + Math.abs(eb - item.b) < 90;
            });
            if (!tooClose) swatches.push({ hex: item.hex, weight: item.weight });
          }
          const avgLum = swatches[0] ? ranked[0].lum : luminance;
          const warm = R >= B + 12;
          const cool = B >= R + 12;
          const family = avgLum < 0.2 ? "dark" : warm ? "warm" : cool ? "cool" : "neutral";
          resolve({ colour: `rgb(${R} ${G} ${B})`, luminance, swatches, family });
        } catch {
          resolve(null);
        }
      };
      image.onerror = () => resolve(null);
      image.src = src;
    });
  }

  // src/ui.tsx
  var import_react2 = __toESM(require_react());

  // src/qr.ts
  var ECC = {
    1: { ec: 10, blocks: [16] },
    2: { ec: 16, blocks: [28] },
    3: { ec: 26, blocks: [44] },
    4: { ec: 18, blocks: [32, 32] },
    5: { ec: 24, blocks: [43, 43] },
    6: { ec: 16, blocks: [27, 27, 27, 27] },
    7: { ec: 18, blocks: [31, 31, 31, 31] },
    8: { ec: 22, blocks: [38, 38, 39, 39] }
  };
  var ALIGN = {
    1: [],
    2: [6, 18],
    3: [6, 22],
    4: [6, 26],
    5: [6, 30],
    6: [6, 34],
    7: [6, 22, 38],
    8: [6, 24, 42]
  };
  var EXP = new Uint8Array(512);
  var LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 285;
    }
    for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
  })();
  var mul = (a, b) => a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  function generator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i += 1) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= mul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }
  function ecc(data, degree, gen) {
    const res = new Array(degree).fill(0);
    for (const byte of data) {
      const factor = byte ^ res[0];
      res.shift();
      res.push(0);
      for (let i = 0; i < degree; i += 1) res[i] ^= mul(gen[i + 1], factor);
    }
    return res;
  }
  function utf8(text) {
    const out = [];
    const bytes = new TextEncoder().encode(text);
    for (const byte of bytes) out.push(byte);
    return out;
  }
  function bitsToBytes(bits) {
    const out = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j += 1) byte = byte << 1 | (bits[i + j] || 0);
      out.push(byte);
    }
    return out;
  }
  function versionFor(length) {
    for (let version = 1; version <= 8; version += 1) {
      const capacity = ECC[version].blocks.reduce((sum, value) => sum + value, 0);
      const countBits = version < 10 ? 8 : 16;
      if (length + 2 + countBits / 8 <= capacity) return version;
    }
    return 8;
  }
  function dataCodewords(bytes, version) {
    const capacity = ECC[version].blocks.reduce((sum, value) => sum + value, 0);
    const bits = [];
    const push2 = (value, count) => {
      for (let i = count - 1; i >= 0; i -= 1) bits.push(value >> i & 1);
    };
    push2(4, 4);
    push2(bytes.length, version < 10 ? 8 : 16);
    for (const byte of bytes) push2(byte, 8);
    const max = capacity * 8;
    for (let i = 0; i < 4 && bits.length < max; i += 1) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const out = bitsToBytes(bits);
    let pad = true;
    while (out.length < capacity) {
      out.push(pad ? 236 : 17);
      pad = !pad;
    }
    return out;
  }
  function interleave(data, version) {
    const { ec, blocks } = ECC[version];
    const gen = generator(ec);
    const chunks = [];
    const ecs = [];
    let offset = 0;
    for (const size of blocks) {
      const chunk = data.slice(offset, offset + size);
      offset += size;
      chunks.push(chunk);
      ecs.push(ecc(chunk, ec, gen));
    }
    const out = [];
    const longest = Math.max(...blocks);
    for (let i = 0; i < longest; i += 1) {
      for (const chunk of chunks) if (i < chunk.length) out.push(chunk[i]);
    }
    for (let i = 0; i < ec; i += 1) {
      for (const chunk of ecs) out.push(chunk[i]);
    }
    return out;
  }
  function bch(value, poly, shift) {
    let d = value << shift;
    const top = (x) => 31 - Math.clz32(x);
    while (top(d) - top(poly) >= 0) d ^= poly << top(d) - top(poly);
    return d;
  }
  function formatBits(mask) {
    const data = 0 << 3 | mask;
    const bits = (data << 10 | bch(data, 1335, 10)) ^ 21522;
    return bits & 32767;
  }
  function versionBits(version) {
    return version << 12 | bch(version, 7973, 12);
  }
  function maskAt(mask, row, col) {
    switch (mask) {
      case 0:
        return (row + col) % 2 === 0;
      case 1:
        return row % 2 === 0;
      case 2:
        return col % 3 === 0;
      case 3:
        return (row + col) % 3 === 0;
      case 4:
        return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
      case 5:
        return row * col % 2 + row * col % 3 === 0;
      case 6:
        return (row * col % 2 + row * col % 3) % 2 === 0;
      default:
        return ((row + col) % 2 + row * col % 3) % 2 === 0;
    }
  }
  function build(bytes, version, mask) {
    const size = 17 + version * 4;
    const modules = Array.from({ length: size }, () => new Array(size).fill(false));
    const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (row, col, dark) => {
      if (row < 0 || col < 0 || row >= size || col >= size) return;
      modules[row][col] = dark;
      fixed[row][col] = true;
    };
    for (const [top, left] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
      for (let r = -1; r <= 7; r += 1) {
        for (let c = -1; c <= 7; c += 1) {
          const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark = inside && (r === 0 || r === 6 || c === 0 || c === 6 || r >= 2 && r <= 4 && c >= 2 && c <= 4);
          set(top + r, left + c, dark);
        }
      }
    }
    for (let i = 8; i < size - 8; i += 1) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }
    const centres = ALIGN[version] ?? [];
    for (const row of centres) {
      for (const col of centres) {
        if (row === 6 && col === 6 || row === 6 && col === size - 7 || row === size - 7 && col === 6) continue;
        for (let r = -2; r <= 2; r += 1) {
          for (let c = -2; c <= 2; c += 1) {
            const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
            set(row + r, col + c, dark);
          }
        }
      }
    }
    set(size - 8, 8, true);
    const format = formatBits(mask);
    for (let i = 0; i < 15; i += 1) {
      const dark = (format >> 14 - i & 1) === 1;
      if (i < 6) set(8, i, dark);
      else if (i === 6) set(8, 7, dark);
      else if (i === 7) set(8, 8, dark);
      else if (i === 8) set(7, 8, dark);
      else set(14 - i, 8, dark);
      if (i < 7) set(size - 1 - i, 8, dark);
      else set(8, size - 15 + i, dark);
    }
    if (version >= 7) {
      const bits = versionBits(version);
      for (let i = 0; i < 18; i += 1) {
        const dark = (bits >> i & 1) === 1;
        const row = Math.floor(i / 3);
        const col = size - 11 + i % 3;
        set(row, col, dark);
        set(col, row, dark);
      }
    }
    const stream = interleave(dataCodewords(bytes, version), version);
    let index = 0;
    const totalBits = stream.length * 8;
    const bitAt = (position) => {
      if (position >= totalBits) return 0;
      return stream[Math.floor(position / 8)] >> 7 - position % 8 & 1;
    };
    let upward = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col -= 1;
      for (let step = 0; step < size; step += 1) {
        const row = upward ? size - 1 - step : step;
        for (let k = 0; k < 2; k += 1) {
          const c = col - k;
          if (fixed[row][c]) continue;
          const bit = bitAt(index) === 1;
          modules[row][c] = maskAt(mask, row, c) ? !bit : bit;
          index += 1;
        }
      }
      upward = !upward;
    }
    return { size, modules };
  }
  function penalty(matrix) {
    const { size, modules } = matrix;
    let score = 0;
    const runs = (get) => {
      for (let i = 0; i < size; i += 1) {
        let run = 1;
        for (let j = 1; j < size; j += 1) {
          if (get(i, j) === get(i, j - 1)) run += 1;
          else {
            if (run >= 5) score += run - 2;
            run = 1;
          }
        }
        if (run >= 5) score += run - 2;
      }
    };
    runs((i, j) => modules[i][j]);
    runs((j, i) => modules[i][j]);
    for (let r = 0; r < size - 1; r += 1) {
      for (let c = 0; c < size - 1; c += 1) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
      }
    }
    const pattern = [true, false, true, true, true, false, true, false, false, false, false];
    const check = (get) => {
      for (let i = 0; i < size; i += 1) {
        for (let j = 0; j + 11 <= size; j += 1) {
          let hit = true;
          for (let k = 0; k < 11; k += 1) if (get(i, j + k) !== pattern[k]) {
            hit = false;
            break;
          }
          if (hit) score += 40;
          hit = true;
          for (let k = 0; k < 11; k += 1) if (get(i, j + k) !== pattern[10 - k]) {
            hit = false;
            break;
          }
          if (hit) score += 40;
        }
      }
    };
    check((i, j) => modules[i][j]);
    check((j, i) => modules[i][j]);
    let dark = 0;
    for (const row of modules) for (const cell of row) if (cell) dark += 1;
    const ratio = dark * 100 / (size * size);
    score += Math.floor(Math.abs(ratio - 50) / 5) * 10;
    return score;
  }
  function qrMatrix(text, forcedMask) {
    const bytes = utf8(text);
    const version = versionFor(bytes.length);
    if (forcedMask !== void 0) return build(bytes, version, forcedMask);
    let best = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask += 1) {
      const candidate = build(bytes, version, mask);
      const score = penalty(candidate);
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    return best;
  }
  function qrPath(matrix) {
    const parts = [];
    for (let row = 0; row < matrix.size; row += 1) {
      let col = 0;
      while (col < matrix.size) {
        if (!matrix.modules[row][col]) {
          col += 1;
          continue;
        }
        let end = col;
        while (end < matrix.size && matrix.modules[row][end]) end += 1;
        parts.push(`M${col} ${row}h${end - col}v1h${-(end - col)}z`);
        col = end;
      }
    }
    return parts.join("");
  }

  // src/sound.ts
  var ctx = null;
  var master = null;
  var tone = null;
  var noise = null;
  var space = null;
  var on = false;
  function makeRoom(context) {
    const seconds = 2.6;
    const length = Math.floor(context.sampleRate * seconds);
    const impulse = context.createBuffer(2, length, context.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        const decay = Math.pow(1 - i / length, 2.6);
        data[i] = (Math.random() * 2 - 1) * decay * (channel === 0 ? 1 : 0.92);
      }
    }
    const convolver = context.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.115;
      tone = ctx.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 3200;
      tone.Q.value = 0.4;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.knee.value = 18;
      comp.ratio.value = 2.4;
      const room = makeRoom(ctx);
      room.buffer = null;
      space = ctx.createGain();
      space.gain.value = 0;
      space.connect(room);
      room.connect(tone);
      master.connect(tone);
      tone.connect(comp);
      comp.connect(ctx.destination);
      const length = Math.floor(ctx.sampleRate * 1.2);
      noise = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noise.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        last = (last + (Math.random() * 2 - 1) * 0.12) * 0.985;
        data[i] = last;
      }
    }
    if (ctx.state === "suspended") void ctx.resume();
  }
  function setSound(value) {
    const was = on;
    on = value;
    if (value) unlock();
    if (value && !was) chime();
    if (!value && was) fall();
  }
  function note(freq, length, level, type = "sine", delay = 0, glideTo, pan = 0) {
    if (!on || !ctx || !master) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, glideTo), t0 + length);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(level, t0 + Math.min(0.03, length * 0.25));
    gain.gain.exponentialRampToValueAtTime(1e-4, t0 + length);
    const sheen = null;
    if (false) {
      const sheen2 = ctx.createOscillator();
      const sheenGain = ctx.createGain();
      sheen.type = "sine";
      sheen.frequency.setValueAtTime(freq * 2, t0);
      sheenGain.gain.setValueAtTime(0, t0);
      sheenGain.gain.linearRampToValueAtTime(level * 0.16, t0 + Math.min(0.04, length * 0.3));
      sheenGain.gain.exponentialRampToValueAtTime(1e-4, t0 + length * 0.9);
      sheen2.connect(sheenGain);
      sheenGain.connect(panner);
      osc.connect(gain);
      gain.connect(master);
      panner.connect(master);
      osc.start(t0);
      osc.stop(t0 + length + 0.05);
    }
  }
  function breath(from, to, length, level, delay = 0) {
    if (!on || !ctx || !master || !noise) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = "lowpass";
    band.Q.value = 0.6;
    band.frequency.setValueAtTime(from, t0);
    band.frequency.exponentialRampToValueAtTime(Math.max(80, to), t0 + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(level, t0 + length * 0.35);
    gain.gain.exponentialRampToValueAtTime(1e-4, t0 + length);
    const panner2 = ctx.createStereoPanner();
    panner2.pan.value = delay % 0.1 > 0.05 ? 0.25 : -0.25;
    src.connect(band);
    band.connect(gain);
    gain.connect(master);
    panner2.connect(master);
    src.start(t0);
    src.stop(t0 + length + 0.05);
  }
  function click() {
    if (!on) return;
    unlock();
    breath(2200, 1100, 0.06, 0.34);
    note(196, 0.09, 0.13, "triangle");
  }
  function tick() {
    if (!on) return;
    unlock();
    note(880, 0.07, 0.12);
    note(1320, 0.05, 0.05, "sine", 0.01);
  }
  function hover() {
    if (!on) return;
    unlock();
    note(1174.66, 0.05, 0.045);
  }
  function transition(direction = 1) {
    if (!on) return;
    unlock();
    if (direction >= 0) {
      note(329.63, 0.28, 0.1, "sine");
      note(493.88, 0.34, 0.08, "sine", 0.07);
      note(164.81, 0.42, 0.09, "sine", 0, 146.83);
      breath(1100, 520, 0.36, 0.1);
    } else {
      note(493.88, 0.26, 0.09, "sine");
      note(329.63, 0.34, 0.08, "sine", 0.07);
      note(146.83, 0.42, 0.09, "sine", 0, 164.81);
      breath(520, 1100, 0.36, 0.09);
    }
  }
  function entry() {
    if (!on) return;
    unlock();
    [261.63, 392, 523.25, 659.25].forEach((freq, index) => {
      note(freq, 2.1 - index * 0.18, 0.075 - index * 8e-3, "sine", index * 0.09);
    });
    breath(600, 2400, 1.6, 0.07, 0.05);
  }
  function chime() {
    [523.25, 659.25, 783.99].forEach((freq, index) => note(freq, 0.5, 0.09, "sine", index * 0.07));
  }
  function fall() {
    [783.99, 659.25, 523.25].forEach((freq, index) => note(freq, 0.34, 0.07, "sine", index * 0.06));
  }
  function soundWhatsApp() {
    if (!on) return;
    unlock();
    note(587.33, 0.2, 0.11, "sine");
    note(880, 0.28, 0.09, "sine", 0.11);
    breath(1200, 1600, 0.22, 0.04, 0.02);
  }
  function soundTikTok() {
    if (!on) return;
    unlock();
    [659.25, 830.61, 987.77].forEach((freq, index) => {
      note(freq, 0.16, 0.085, "triangle", index * 0.06);
      note(freq * 2, 0.1, 0.02, "sine", index * 0.06);
    });
  }
  function soundInstagram() {
    if (!on) return;
    unlock();
    breath(2400, 900, 0.07, 0.22);
    breath(900, 600, 0.1, 0.12, 0.06);
    note(587.33, 0.09, 0.05, "sine", 0.02);
  }
  function soundFacebook() {
    if (!on) return;
    unlock();
    note(130.81, 0.26, 0.12, "sine", 0, 110);
    note(392, 0.34, 0.06, "sine", 0.05);
    breath(600, 400, 0.2, 0.06);
  }
  function open() {
    if (!on) return;
    unlock();
    note(329.63, 0.32, 0.07, "sine", 0, 440);
    breath(700, 1800, 0.3, 0.06);
  }
  function close() {
    if (!on) return;
    unlock();
    note(440, 0.26, 0.06, "sine", 0, 329.63);
    breath(1800, 700, 0.26, 0.05);
  }
  function success() {
    if (!on) return;
    unlock();
    [523.25, 659.25].forEach((freq, index) => note(freq, 0.26, 0.075, "sine", index * 0.09));
  }
  function menuOpen() {
    if (!on) return;
    unlock();
    breath(700, 2600, 0.34, 0.09);
    note(261.63, 0.42, 0.07, "sine", 0, 329.63, -0.2);
    note(392, 0.5, 0.05, "sine", 0.05, 523.25, 0.2);
  }
  function menuClose() {
    if (!on) return;
    unlock();
    breath(2200, 700, 0.3, 0.08);
    note(329.63, 0.36, 0.06, "sine", 0, 261.63, 0.2);
  }
  function themeShift(toLight) {
    if (!on) return;
    unlock();
    if (toLight) {
      note(523.25, 0.5, 0.07, "sine", 0, 783.99, -0.15);
      note(659.25, 0.46, 0.05, "sine", 0.06, 987.77, 0.15);
    } else {
      note(659.25, 0.5, 0.07, "sine", 0, 440, 0.15);
      note(440, 0.46, 0.05, "sine", 0.06, 329.63, -0.15);
    }
  }
  function filterTick(index = 0) {
    if (!on) return;
    unlock();
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99];
    note(scale[index % scale.length], 0.2, 0.08, "sine", 0, void 0, (index % 5 - 2) / 4);
  }
  function typeTick() {
    if (!on) return;
    unlock();
    note(1568, 0.03, 0.028, "sine");
  }
  function confirm() {
    if (!on) return;
    unlock();
    note(587.33, 0.24, 0.07, "sine", 0, void 0, -0.1);
    note(880, 0.3, 0.05, "sine", 0.07, void 0, 0.1);
    breath(1600, 2400, 0.2, 0.03, 0.02);
  }

  // src/ui.tsx
  var import_jsx_runtime2 = __toESM(require_jsx_runtime());
  var push = null;
  function toast(text) {
    if (push) push({ id: Date.now() + Math.random(), text });
  }
  function Toasts() {
    const [items, setItems] = (0, import_react2.useState)([]);
    (0, import_react2.useEffect)(() => {
      push = (item) => {
        setItems((current) => [...current.slice(-2), item]);
        window.setTimeout(() => setItems((current) => current.filter((entry2) => entry2.id !== item.id)), 2800);
      };
      return () => {
        push = null;
      };
    }, []);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-toasts", role: "status", "aria-live": "polite", children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-toast", children: item.text }, item.id)) });
  }
  function QRCode({ text, label }) {
    const matrix = (0, import_react2.useMemo)(() => qrMatrix(text), [text]);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: "pg-qr-svg", viewBox: `-2 -2 ${matrix.size + 4} ${matrix.size + 4}`, role: "img", "aria-label": label, shapeRendering: "crispEdges", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: qrPath(matrix), fill: "#08080a" }) });
  }
  function QRCard({ lang }) {
    const t = copy[lang];
    const [url, setUrl] = (0, import_react2.useState)("");
    const water = useWater();
    (0, import_react2.useEffect)(() => {
      setUrl(siteUrl());
    }, []);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-qr-card pg-water", ref: water, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-qr-frame", children: url ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(QRCode, { text: url, label: `${t.qrTitle} \u2014 ${url}` }) : null }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-qr-copy", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pg-qr-title", children: t.qrTitle }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pg-qr-body", children: t.qrBody }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pg-qr-hint", children: t.qrHint })
      ] })
    ] });
  }
  function Availability({ lang }) {
    const t = copy[lang];
    const [now, setNow] = (0, import_react2.useState)(() => /* @__PURE__ */ new Date());
    (0, import_react2.useEffect)(() => {
      const timer = window.setInterval(() => setNow(/* @__PURE__ */ new Date()), 3e4);
      return () => window.clearInterval(timer);
    }, []);
    const time = (0, import_react2.useMemo)(() => {
      try {
        return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
          timeZone: "Africa/Cairo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }).format(now);
      } catch {
        return "";
      }
    }, [now, lang]);
    const hour = (0, import_react2.useMemo)(() => {
      try {
        return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", hour12: false }).format(now));
      } catch {
        return 12;
      }
    }, [now]);
    const awake = hour >= 10 && hour < 25;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `pg-avail ${awake ? "is-awake" : "is-asleep"}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-avail-dot", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-avail-main", children: t.availTitle }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "pg-avail-time", children: [
        t.availClock,
        " ",
        time,
        " \xB7 ",
        awake ? t.availOpen : t.availClosed
      ] })
    ] });
  }
  function ShareRow({ lang, poster }) {
    const t = copy[lang];
    const [busy, setBusy] = (0, import_react2.useState)(false);
    const copyLink = async () => {
      click();
      const url = poster ? poster.url : siteUrl();
      await copyText(url);
      confirm();
      toast(t.shareCopied);
    };
    const send = async () => {
      click();
      setBusy(true);
      const result = await shareLink({
        title: "THOMAS \u2014 graphic design and motion",
        text: poster ? `${poster.title} \u2014 Thomas, graphic designer and motion editor.` : "Thomas, graphic designer and motion editor.",
        url: poster ? poster.url : siteUrl()
      });
      setBusy(false);
      if (result === "copied") toast(t.shareCopied);
    };
    const save = () => {
      click();
      downloadText("thomas.vcf", vcard(lang), "text/vcard;charset=utf-8");
      confirm();
      toast(t.savedToast);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-share", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "pg-share-btn", onClick: copyLink, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-share-icon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 16 16", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M6.4 9.6a2.6 2.6 0 0 0 3.7 0l2.3-2.3a2.6 2.6 0 0 0-3.7-3.7l-.9.9", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9.6 6.4a2.6 2.6 0 0 0-3.7 0L3.6 8.7a2.6 2.6 0 0 0 3.7 3.7l.9-.9", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" })
        ] }) }),
        poster ? t.linkToPoster : t.shareCopy
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "pg-share-btn", onClick: send, disabled: busy, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-share-icon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 16 16", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M8 2v8M8 2L5 5M8 2l3 3", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3 9v4h10V9", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" })
        ] }) }),
        t.shareSend
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "pg-share-btn", onClick: save, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-share-icon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 16 16", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "8", cy: "6", r: "2.6", fill: "none", stroke: "currentColor", strokeWidth: "1.3" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3.2 13.2c.6-2.4 2.5-3.6 4.8-3.6s4.2 1.2 4.8 3.6", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" })
        ] }) }),
        t.saveContact
      ] })
    ] });
  }
  function PrintButton({ lang, wide }) {
    const t = copy[lang];
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: `pg-share-btn ${wide ? "is-wide" : ""}`, onClick: () => {
      click();
      window.print();
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-share-icon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 16 16", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4.5 6V2.5h7V6", fill: "none", stroke: "currentColor", strokeWidth: "1.3" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "2.5", y: "6", width: "11", height: "5.5", rx: "1.2", fill: "none", stroke: "currentColor", strokeWidth: "1.3" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4.5 10.5h7v3h-7z", fill: "none", stroke: "currentColor", strokeWidth: "1.3" })
      ] }) }),
      t.printLabel
    ] });
  }
  function Stats({ lang }) {
    const t = copy[lang];
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "pg-stats", children: t.stats.map((stat) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { className: "pg-stat", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-stat-value", children: stat.value }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-stat-label", children: stat.label })
    ] }, stat.label)) });
  }
  function Process({ lang }) {
    const t = copy[lang];
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("section", { className: "pg-process", id: "process", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pg-kicker", children: t.processKicker }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { className: "pg-h2", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Letters, { text: t.processTitle, lang }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pg-lede", children: t.processBody }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ol", { className: "pg-steps", children: t.processSteps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { className: "pg-step", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-step-n", "aria-hidden": "true", children: String(index + 1).padStart(2, "0") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { className: "pg-step-title", children: step.title }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pg-step-body", children: step.body })
      ] }, step.title)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-deliver", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pg-kicker", children: t.deliverKicker }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { className: "pg-h3", children: t.deliverTitle })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "pg-deliver-list", children: t.deliverItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-tick", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { viewBox: "0 0 12 12", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M2.4 6.3l2.4 2.4 4.8-5", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) }) }),
          item
        ] }, item)) })
      ] })
    ] }) });
  }
  function Palette({ lang, swatches }) {
    const t = copy[lang];
    if (!swatches.length) return null;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-palette", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-palette-label", children: t.paletteLabel }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-palette-row", children: swatches.map((swatch) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "button",
        {
          type: "button",
          className: "pg-swatch",
          style: { ["--sw"]: swatch.hex },
          title: `${swatch.hex} \u2014 ${t.paletteCopy}`,
          onClick: async () => {
            tick();
            await copyText(swatch.hex);
            toast(`${t.hexCopied} ${swatch.hex}`);
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-swatch-chip", "aria-hidden": "true" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-swatch-hex", children: swatch.hex })
          ]
        },
        swatch.hex
      )) })
    ] });
  }
  function ChapterRail({ lang, items }) {
    const [active, setActive] = (0, import_react2.useState)(items[0]?.id ?? "");
    (0, import_react2.useEffect)(() => {
      const elements = items.map((item) => document.getElementById(item.id)).filter((element) => Boolean(element));
      if (!elements.length || !("IntersectionObserver" in window)) return;
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry2) => entry2.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      }, { threshold: [0.18, 0.5], rootMargin: "-20% 0px -30% 0px" });
      elements.forEach((element) => observer.observe(element));
      return () => observer.disconnect();
    }, [items]);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("nav", { className: "pg-rail", "aria-label": lang === "ar" ? "\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0635\u0641\u062D\u0629" : "Sections", children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("a", { href: `#${item.id}`, className: `pg-rail-item ${active === item.id ? "is-on" : ""}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-rail-dot", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-rail-label", children: item.label })
    ] }, item.id)) });
  }
  function MobileMenu({ lang, open: open2, onClose, items, theme, setTheme, motion, setMotion, sound, setSound: setSound2, onHelp }) {
    const t = copy[lang];
    const first = (0, import_react2.useRef)(null);
    (0, import_react2.useEffect)(() => {
      if (!open2) return;
      first.current?.focus();
      const onKey = (event) => {
        if (event.key === "Escape") {
          menuClose();
          onClose();
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [open2, onClose]);
    if (!open2) return null;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-sheet", role: "dialog", "aria-modal": "true", "aria-label": t.menuLabel, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-sheet-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-sheet-title", children: t.menuLabel }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "pg-sheet-close", onClick: () => {
          menuClose();
          onClose();
        }, "aria-label": t.closeLabel, children: "\u2715" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("nav", { className: "pg-sheet-nav", children: items.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "a",
        {
          ref: index === 0 ? first : void 0,
          href: `#${item.id}`,
          onClick: () => {
            tick();
            onClose();
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-sheet-n", children: String(index + 1).padStart(2, "0") }),
            item.label
          ]
        },
        item.id
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-sheet-rows", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "pg-sheet-row", onClick: () => {
          themeShift(theme === "dark");
          setTheme(theme === "dark" ? "light" : "dark");
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            t.themeDark,
            " / ",
            t.themeLight
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: theme === "dark" ? t.themeDark : t.themeLight })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "pg-sheet-row", onClick: () => {
          tick();
          setMotion(motion === "full" ? "calm" : "full");
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            t.motionFull,
            " / ",
            t.motionCalm
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: motion === "full" ? t.motionFull : t.motionCalm })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "pg-sheet-row", onClick: () => {
          setSound2(!sound);
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t.soundLabel }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: sound ? t.soundOn : t.soundOff })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "pg-sheet-row", onClick: () => {
          tick();
          onHelp();
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t.helpTitle }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "?" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-sheet-foot", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ShareRow, { lang }) })
    ] });
  }
  function HelpOverlay({ lang, open: open2, onClose }) {
    const t = copy[lang];
    const closeRef = (0, import_react2.useRef)(null);
    (0, import_react2.useEffect)(() => {
      if (!open2) return;
      closeRef.current?.focus();
      const onKey = (event) => {
        if (event.key === "Escape") onClose();
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [open2, onClose]);
    if (!open2) return null;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-modal", role: "dialog", "aria-modal": "true", "aria-label": t.helpTitle, onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-modal-card", onClick: (event) => event.stopPropagation(), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pg-modal-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-modal-title", children: t.helpTitle }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { ref: closeRef, type: "button", className: "pg-sheet-close", onClick: onClose, "aria-label": t.closeLabel, children: "\u2715" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("dl", { className: "pg-keys", children: t.shortcuts.map((shortcut) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("dt", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("kbd", { children: shortcut.keys }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("dd", { children: shortcut.what })
      ] }, shortcut.keys)) })
    ] }) });
  }
  function FloatingWhatsApp({ lang, show }) {
    const t = copy[lang];
    const message = lang === "ar" ? "\u0623\u0647\u0644\u0627\u064B \u062A\u0648\u0645\u0627\u0633\u060C \u0634\u0641\u062A \u0627\u0644\u0645\u0648\u0642\u0639 \u0648\u0639\u0627\u064A\u0632 \u0623\u062A\u0643\u0644\u0645 \u0639\u0646 \u0634\u063A\u0644." : "Hi Thomas, I saw your site and I would like to talk about work.";
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "a",
      {
        className: `pg-float ${show ? "is-on" : ""}`,
        href: `https://wa.me/201279595316?text=${encodeURIComponent(message)}`,
        target: "_blank",
        rel: "noreferrer",
        onClick: soundWhatsApp,
        "aria-label": t.contactCta,
        tabIndex: show ? 0 : -1,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 3.2a8.6 8.6 0 0 0-7.3 13.1L3.4 21l4.9-1.3A8.6 8.6 0 1 0 12 3.2z", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 8.6c.4-.9 1-.9 1.3 0l.5 1.2-.8.9c.6 1.3 1.6 2.2 2.9 2.8l.9-.8 1.2.5c.9.4.9 1 0 1.4-1 .5-2.3.3-3.7-.6-1.5-1-2.6-2.4-3.1-4-.2-.6-.1-1.1.3-1.4z", fill: "currentColor" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t.ctaWhats })
        ]
      }
    );
  }
  function BackToTop({ lang, show, progress }) {
    const t = copy[lang];
    const circumference = 2 * Math.PI * 15;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "button",
      {
        type: "button",
        className: `pg-top ${show ? "is-on" : ""}`,
        onClick: () => {
          tick();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        "aria-label": lang === "ar" ? "\u0627\u0631\u062C\u0639 \u0644\u0641\u0648\u0642" : "Back to top",
        title: lang === "ar" ? "\u0627\u0631\u062C\u0639 \u0644\u0641\u0648\u0642" : "Back to top",
        tabIndex: show ? 0 : -1,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 36 36", "aria-hidden": "true", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "18", cy: "18", r: "15", fill: "none", stroke: "rgb(255 255 255 / .18)", strokeWidth: "1.4" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "circle",
              {
                cx: "18",
                cy: "18",
                r: "15",
                fill: "none",
                stroke: "currentColor",
                strokeWidth: "1.4",
                strokeDasharray: circumference,
                strokeDashoffset: circumference * (1 - Math.max(0, Math.min(1, progress))),
                transform: "rotate(-90 18 18)",
                strokeLinecap: "round"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-top-arrow", "aria-hidden": "true", children: "\u2191" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-sr", children: t.scroll })
        ]
      }
    );
  }
  function useGlass(hostRef, index, selector = "[data-glass]") {
    const [style, setStyle] = (0, import_react2.useState)({ opacity: 0 });
    (0, import_react2.useEffect)(() => {
      const host = hostRef.current;
      if (!host) return;
      const place = () => {
        const items = host.querySelectorAll(selector);
        const target = items[index];
        if (!target) {
          setStyle({ opacity: 0 });
          return;
        }
        setStyle({
          opacity: 1,
          width: target.offsetWidth,
          height: target.offsetHeight,
          transform: `translate(${target.offsetLeft}px, ${target.offsetTop}px)`
        });
      };
      place();
      const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
      observer?.observe(host);
      window.addEventListener("resize", place);
      return () => {
        observer?.disconnect();
        window.removeEventListener("resize", place);
      };
    }, [hostRef, index, selector]);
    return style;
  }
  function SideProgress({ progress }) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-side", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "pg-side-track", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-side-fill", style: { transform: `scaleY(${Math.max(0.02, Math.min(1, progress))})` } }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-side-streak" })
    ] }) });
  }
  function Motes({ count = 54 }) {
    const items = (0, import_react2.useMemo)(() => Array.from({ length: count }, (_, index) => ({
      id: index,
      left: index * 37.7 % 100,
      top: index * 61.3 % 100,
      size: 1 + index * 7 % 3,
      delay: -(index * 1.37 % 18),
      duration: 16 + index * 3.1 % 14
    })), [count]);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pg-motes", "aria-hidden": "true", children: items.map((mote) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "span",
      {
        style: {
          left: `${mote.left}%`,
          top: `${mote.top}%`,
          width: `${mote.size}px`,
          height: `${mote.size}px`,
          animationDelay: `${mote.delay}s`,
          animationDuration: `${mote.duration}s`
        }
      },
      mote.id
    )) });
  }
  function Letters({ text, lang }) {
    if (lang === "ar") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: text });
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: Array.from(text).map((char, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pg-letter", style: { ["--i"]: index }, "aria-hidden": "true", children: char === " " ? "\xA0" : char }, index)) });
  }
  function useWater(strength = 1) {
    const ref = (0, import_react2.useRef)(null);
    (0, import_react2.useEffect)(() => {
      const element = ref.current;
      if (!element) return;
      let frame = 0;
      const move = (event) => {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          element.style.setProperty("--wx", (x * strength).toFixed(3));
          element.style.setProperty("--wy", (y * strength).toFixed(3));
          element.style.setProperty("--wgx", `${(50 + x * 60).toFixed(1)}%`);
          element.style.setProperty("--wgy", `${(50 + y * 60).toFixed(1)}%`);
        });
      };
      const rest = () => {
        element.style.setProperty("--wx", "0");
        element.style.setProperty("--wy", "0");
        element.style.setProperty("--wgx", "50%");
        element.style.setProperty("--wgy", "50%");
      };
      element.addEventListener("pointermove", move, { passive: true });
      element.addEventListener("pointerleave", rest);
      element.addEventListener("pointercancel", rest);
      return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", rest);
        element.removeEventListener("pointercancel", rest);
        if (frame) cancelAnimationFrame(frame);
      };
    }, [strength]);
    return ref;
  }

  // src/Posters.tsx
  var import_jsx_runtime3 = __toESM(require_jsx_runtime());
  var MATERIAL = {
    Identity: "grid",
    Social: "smoke",
    Fashion: "silk",
    Campaign: "wave",
    Print: "paper",
    Seasonal: "embers",
    Product: "mist",
    Retouch: "grain"
  };
  function familyOf(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum < 0.2 && max - min < 0.18) return "dark";
    if (max - min < 0.08) return "neutral";
    if (b >= r && b >= g) return "cool";
    if (g >= r && g >= b) return "cool";
    return "warm";
  }
  function layerStyle(id) {
    const world = worlds[id] ?? worlds.p01;
    return {
      ["--c1"]: world.glow,
      ["--c2"]: world.bg2,
      ["--c3"]: world.accent,
      ["--c4"]: world.bg
    };
  }
  function Posters({ lang, calm }) {
    const t = copy[lang];
    const [tag, setTag] = (0, import_react3.useState)("all");
    const [family, setFamily] = (0, import_react3.useState)("all");
    const [query, setQuery] = (0, import_react3.useState)("");
    const [activeId, setActiveId] = (0, import_react3.useState)(posters[0].id);
    const [previousId, setPreviousId] = (0, import_react3.useState)(null);
    const [direction, setDirection] = (0, import_react3.useState)(1);
    const [lightbox, setLightbox] = (0, import_react3.useState)(false);
    const drag = (0, import_react3.useRef)(null);
    const sectionRef = (0, import_react3.useRef)(null);
    const searchRef = (0, import_react3.useRef)(null);
    const stageWater = useWater(1);
    const dotsRef = (0, import_react3.useRef)(null);
    const tagsRef = (0, import_react3.useRef)(null);
    const coloursRef = (0, import_react3.useRef)(null);
    const tags = (0, import_react3.useMemo)(() => {
      const seen = [];
      for (const poster2 of posters) if (!seen.includes(poster2.tag)) seen.push(poster2.tag);
      return seen;
    }, []);
    const visible = (0, import_react3.useMemo)(() => {
      const needle = query.trim().toLowerCase();
      return posters.filter((poster2) => {
        const ar = posterAr[poster2.id];
        if (tag !== "all" && poster2.tag !== tag) return false;
        if (family !== "all" && familyOf((worlds[poster2.id] ?? worlds.p01).accent) !== family) return false;
        if (!needle) return true;
        const haystack = [poster2.title, poster2.what, poster2.made, poster2.tag, poster2.format, ar?.title, ar?.what, ar?.made].filter(Boolean).join(" ").toLowerCase();
        return haystack.includes(needle);
      });
    }, [tag, family, query]);
    const index = Math.max(0, visible.findIndex((poster2) => poster2.id === activeId));
    const poster = visible[index] ?? posters.find((item) => item.id === activeId) ?? posters[0];
    const world = worlds[poster.id] ?? worlds.p01;
    const current = readPoster(lang, poster.id);
    const previousPoster = previousId ? posters.find((item) => item.id === previousId) : null;
    const count = lang === "ar" ? toArabicDigits(index + 1) : String(index + 1).padStart(2, "0");
    const total = lang === "ar" ? toArabicDigits(visible.length) : String(visible.length);
    const [sampled, setSampled] = (0, import_react3.useState)(null);
    (0, import_react3.useEffect)(() => {
      let alive = true;
      samplePoster(poster.src).then((result) => {
        if (!alive) return;
        setSampled(result);
        const root = document.querySelector(".pg-site");
        if (root && result?.swatches?.length) {
          root.style.setProperty("--flow-a", result.swatches[0]?.hex ?? result.colour);
          root.style.setProperty("--flow-b", result.swatches[1]?.hex ?? result.colour);
        }
      }).catch(() => void 0);
      return () => {
        alive = false;
      };
    }, [poster.src]);
    (0, import_react3.useEffect)(() => {
      const next = visible[(index + 1) % Math.max(1, visible.length)];
      if (!next) return;
      const image = new Image();
      image.src = next.src;
    }, [index, visible]);
    const go = (0, import_react3.useCallback)((step) => {
      if (!visible.length) return;
      const next = (index + step + visible.length) % visible.length;
      if (visible[next].id === poster.id) return;
      setPreviousId(poster.id);
      setDirection(step);
      setActiveId(visible[next].id);
      transition(step);
    }, [index, visible, poster.id]);
    const select = (0, import_react3.useCallback)((id) => {
      if (id === poster.id) return;
      const from = visible.findIndex((item) => item.id === poster.id);
      const to = visible.findIndex((item) => item.id === id);
      setPreviousId(poster.id);
      setDirection(to >= from ? 1 : -1);
      setActiveId(id);
      transition(to >= from ? 1 : -1);
    }, [visible, poster.id]);
    (0, import_react3.useEffect)(() => {
      if (previousId === null) return;
      const timer = window.setTimeout(() => setPreviousId(null), 1100);
      return () => window.clearTimeout(timer);
    }, [previousId, activeId]);
    (0, import_react3.useEffect)(() => {
      if (typeof window === "undefined") return;
      const hash = window.location.hash;
      const match = /^#\/work\/(p\d{2})$/.exec(hash);
      if (!match) return;
      const found = posters.find((item) => item.id === match[1]);
      if (!found) return;
      setTag("all");
      setFamily("all");
      setQuery("");
      setActiveId(found.id);
      window.setTimeout(() => {
        const element = document.getElementById("work");
        if (element) window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 6);
      }, 60);
    }, []);
    const writeHash = (0, import_react3.useCallback)((id) => {
      if (typeof window === "undefined" || !window.history?.replaceState) return;
      const next = `${window.location.pathname}${window.location.search}#/work/${id}`;
      window.history.replaceState(null, "", next);
    }, []);
    (0, import_react3.useEffect)(() => {
      writeHash(poster.id);
    }, [poster.id, writeHash]);
    (0, import_react3.useEffect)(() => {
      const element = sectionRef.current;
      if (!element) return;
      const onKey = (event) => {
        if (lightbox) return;
        const target = event.target;
        if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(t.lang === "ar" ? -1 : 1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(t.lang === "ar" ? 1 : -1);
        }
      };
      element.addEventListener("keydown", onKey);
      return () => element.removeEventListener("keydown", onKey);
    }, [go, lang, lightbox, t.lang]);
    (0, import_react3.useEffect)(() => {
      if (!lightbox) return;
      const onKey = (event) => {
        if (event.key === "Escape") {
          close();
          setLightbox(false);
        }
        if (event.key === "ArrowRight") go(t.lang === "ar" ? -1 : 1);
        if (event.key === "ArrowLeft") go(t.lang === "ar" ? 1 : -1);
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [lightbox, go, t.lang]);
    const askMessage = lang === "ar" ? `\u0623\u0647\u0644\u0627\u064B \u062A\u0648\u0645\u0627\u0633\u060C \u0634\u0641\u062A \u0628\u0648\u0633\u062A\u0631 \xAB${current.title}\xBB \u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0642\u0639 (${siteUrl(`#/work/${poster.id}`)}) \u0648\u0639\u0627\u064A\u0632 \u0623\u0639\u0631\u0641 \u062A\u0641\u0627\u0635\u064A\u0644 \u0623\u0643\u062A\u0631.` : `Hi Thomas, I saw "${current.title}" on your site (${siteUrl(`#/work/${poster.id}`)}) and I would like to know more about it.`;
    const posterUrl = siteUrl(`#/work/${poster.id}`);
    const body = (id) => {
      const text = readPoster(lang, id);
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pg-world-tag", children: text.tag }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { className: "pg-world-name", children: text.title }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pg-world-what", children: text.what }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pg-world-spec", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            t.size,
            " ",
            lang === "ar" ? toArabicDigits(text.poster.width) : text.poster.width,
            " \xD7 ",
            lang === "ar" ? toArabicDigits(text.poster.height) : text.poster.height
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: text.format }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: text.made })
        ] }),
        text.note && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pg-world-note", children: text.note })
      ] });
    };
    const tagList = (0, import_react3.useMemo)(() => ["all", ...tags], [tags]);
    const tagIndex = tag === "all" ? 0 : tagList.indexOf(tag) + 0;
    const colourList = ["all", "warm", "cool", "neutral", "dark"];
    const colourIndex = family === "all" ? 0 : colourList.indexOf(family);
    const dotGlass = useGlass(dotsRef, index);
    const tagGlass = useGlass(tagsRef, Math.max(0, tagIndex));
    const colourGlass = useGlass(coloursRef, Math.max(0, colourIndex));
    const reset = () => {
      tick();
      setTag("all");
      setFamily("all");
      setQuery("");
    };
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "section",
      {
        className: "th-worlds pg-worlds",
        id: "work",
        ref: sectionRef,
        tabIndex: 0,
        "aria-label": t.archiveTitle,
        style: {
          ...layerStyle(poster.id),
          ...sampled ? { ["--w-sampled"]: sampled.colour, ["--w-halo"]: String(sampled.luminance < 0.34 ? 0.62 : 0.42) } : {}
        },
        onPointerDown: (event) => {
          drag.current = { x: event.clientX, y: event.clientY };
        },
        onPointerUp: (event) => {
          const start = drag.current;
          drag.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
        },
        onPointerCancel: () => {
          drag.current = null;
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "th-worlds-bgs", "aria-hidden": "true", children: [
            previousPoster && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: `th-world-bg is-out th-mat-${MATERIAL[previousPoster.tag] ?? "grid"}`, style: layerStyle(previousPoster.id) }, `bg-${previousPoster.id}`),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: `th-world-bg is-in th-mat-${MATERIAL[poster.tag] ?? "grid"}`, style: layerStyle(poster.id) }, `bg-${poster.id}`)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-world-word", "aria-hidden": "true", children: t.archiveWord }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-world-ghost", "aria-hidden": "true", children: count }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-worlds-inner", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-worlds-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pg-worlds-kicker", children: t.archiveKicker }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pg-worlds-count", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("b", { children: count }),
                " ",
                t.ofLabel,
                " ",
                total
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-world-tools", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-filters", role: "group", "aria-label": t.filterLabel, ref: tagsRef, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-glass", style: tagGlass, "aria-hidden": "true" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", "data-glass": true, className: `pg-filter ${tag === "all" && family === "all" && !query ? "is-on" : ""}`, onClick: reset, children: t.filterAll }),
                tags.map((item) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    "data-glass": true,
                    className: `pg-filter ${tag === item ? "is-on" : ""}`,
                    "aria-pressed": tag === item,
                    onClick: () => {
                      filterTick(tags.indexOf(item) + 1);
                      setTag(tag === item ? "all" : item);
                    },
                    children: lang === "ar" ? tagAr[item] ?? item : item
                  },
                  item
                ))
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-filters pg-filters-colour", role: "group", "aria-label": t.colourLabel, ref: coloursRef, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-glass", style: colourGlass, "aria-hidden": "true" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", "data-glass": true, className: `pg-filter pg-filter-colour ${family === "all" ? "is-on" : ""}`, onClick: () => {
                  tick();
                  setFamily("all");
                }, children: t.filterAll }),
                ["warm", "cool", "neutral", "dark"].map((item) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "button",
                  {
                    type: "button",
                    "data-glass": true,
                    className: `pg-filter pg-filter-colour is-${item} ${family === item ? "is-on" : ""}`,
                    "aria-pressed": family === item,
                    onClick: () => {
                      filterTick(colourList.indexOf(item));
                      setFamily(family === item ? "all" : item);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-filter-dot", "aria-hidden": "true" }),
                      t[`colour${item[0].toUpperCase()}${item.slice(1)}`]
                    ]
                  },
                  item
                ))
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pg-search", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-sr", children: t.searchLabel }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "7", cy: "7", r: "4.2", fill: "none", stroke: "currentColor", strokeWidth: "1.3" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M10.2 10.2L14 14", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    ref: searchRef,
                    type: "search",
                    value: query,
                    placeholder: t.searchPlaceholder,
                    onChange: (event) => {
                      setQuery(event.target.value);
                      typeTick();
                    },
                    "aria-label": t.searchLabel
                  }
                ),
                query && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-search-clear", onClick: () => {
                  setQuery("");
                  searchRef.current?.focus();
                }, "aria-label": t.clearFilters, children: "\u2715" })
              ] })
            ] }),
            !visible.length && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-empty", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: t.noResults }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-share-btn", onClick: reset, children: t.clearFilters })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: `pg-world-stage pg-water ${direction > 0 ? "is-fwd" : "is-back"} ${calm ? "is-calm" : ""}`, ref: stageWater, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { className: "pg-world-bloom", src: poster.src, alt: "", "aria-hidden": "true" }, `bloom-${poster.id}`),
              previousPoster && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { className: "pg-world-img is-out", src: previousPoster.src, width: previousPoster.width, height: previousPoster.height, alt: "", "aria-hidden": "true" }, `img-${previousPoster.id}`),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "img",
                {
                  className: "pg-world-img is-in",
                  src: poster.src,
                  width: poster.width,
                  height: poster.height,
                  alt: `${current.title} \u2014 ${current.what}`,
                  onClick: () => {
                    open();
                    setLightbox(true);
                  },
                  onLoad: () => void 0
                },
                `img-${poster.id}`
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-world-wipe", "aria-hidden": "true" }, `wipe-${poster.id}`),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { className: "pg-world-spill", src: poster.src, alt: "", "aria-hidden": "true" }, `spill-${poster.id}`),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-world-rim", "aria-hidden": "true" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-world-zoom", onClick: () => {
                open();
                setLightbox(true);
              }, "aria-label": t.viewPoster, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M6 2H2v4M10 2h4v4M10 14h4v-4M6 14H2v-4", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }) }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-world-copy", "aria-live": "polite", children: [
              previousPoster && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pg-world-body is-out", "aria-hidden": "true", children: body(previousPoster.id) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pg-world-body is-in", children: body(poster.id) }, `in-${poster.id}`),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-world-actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("a", { className: "pg-world-ask", href: waLink(askMessage), target: "_blank", rel: "noreferrer", children: [
                  t.ask,
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { "aria-hidden": "true", children: "\u2197" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "pg-world-icon",
                    "aria-label": t.downloadPoster,
                    title: t.downloadPoster,
                    onClick: () => {
                      tick();
                      const link = document.createElement("a");
                      link.href = poster.src;
                      link.download = `thomas-${poster.id}.jpg`;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      success();
                      toast(t.downloadedToast);
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M8 2v8M8 10L5 7M8 10l3-3", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M3 12.5h10", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" })
                    ] })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "pg-world-icon",
                    "aria-label": t.linkToPoster,
                    title: t.linkToPoster,
                    onClick: async () => {
                      confirm();
                      await copyText(posterUrl);
                      toast(t.shareCopied);
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M6.4 9.6a2.6 2.6 0 0 0 3.7 0l2.3-2.3a2.6 2.6 0 0 0-3.7-3.7l-.9.9", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M9.6 6.4a2.6 2.6 0 0 0-3.7 0L3.6 8.7a2.6 2.6 0 0 0 3.7 3.7l.9-.9", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" })
                    ] })
                  }
                )
              ] }),
              sampled && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Palette, { lang, swatches: sampled.swatches })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-worlds-nav", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-world-arrow", onClick: () => go(-1), "aria-label": t.prev, children: "\u2190" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-dots", role: "tablist", "aria-label": t.archiveTitle, ref: dotsRef, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pg-glass pg-glass-dot", style: dotGlass, "aria-hidden": "true" }),
                visible.map((item) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    "data-glass": true,
                    role: "tab",
                    "aria-selected": item.id === poster.id,
                    "aria-label": item.title,
                    title: item.title,
                    className: `pg-dot ${item.id === poster.id ? "is-on" : ""}`,
                    onClick: () => select(item.id)
                  },
                  item.id
                ))
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-world-arrow", onClick: () => go(1), "aria-label": t.next, children: "\u2192" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pg-worlds-foot", children: [
              t.archiveNote,
              (tag !== "all" || family !== "all" || query) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pg-worlds-shown", children: [
                " \xB7 ",
                t.shown,
                " ",
                total
              ] })
            ] })
          ] }),
          lightbox && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pg-lightbox", role: "dialog", "aria-modal": "true", "aria-label": current.title, onClick: () => {
            close();
            setLightbox(false);
          }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-lightbox-inner", onClick: (event) => event.stopPropagation(), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { src: poster.src, alt: `${current.title} \u2014 ${current.what}` }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pg-lightbox-bar", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: current.title }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-lightbox-close", onClick: () => {
                close();
                setLightbox(false);
              }, "aria-label": t.closePoster, children: "\u2715" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-lightbox-nav is-prev", onClick: () => go(-1), "aria-label": t.prev, children: "\u2190" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pg-lightbox-nav is-next", onClick: () => go(1), "aria-label": t.next, children: "\u2192" })
          ] }) })
        ]
      }
    );
  }
  function readPoster(lang, id) {
    const poster = posters.find((item) => item.id === id) ?? posters[0];
    const ar = posterAr[poster.id];
    const arabic = lang === "ar" && ar;
    return {
      poster,
      title: arabic ? ar.title : poster.title,
      what: arabic ? ar.what : poster.what,
      made: arabic ? ar.made : poster.made,
      note: arabic ? ar.note : poster.note,
      tag: lang === "ar" ? tagAr[poster.tag] ?? poster.tag : poster.tag,
      format: lang === "ar" ? formatAr[poster.format] : poster.format
    };
  }

  // src/Intro.tsx
  var import_react4 = __toESM(require_react());
  var import_jsx_runtime4 = __toESM(require_jsx_runtime());
  function Intro({ lang, progress, onDone, calm }) {
    const t = copy[lang];
    const [phase, setPhase] = (0, import_react4.useState)(0);
    const [out, setOut] = (0, import_react4.useState)(false);
    const [ready, setReady] = (0, import_react4.useState)(false);
    const done = (0, import_react4.useRef)(false);
    const buttonRef = (0, import_react4.useRef)(null);
    const enter = () => {
      if (done.current) return;
      done.current = true;
      setSound(true);
      setOut(true);
      entry();
      window.setTimeout(onDone, calm ? 320 : 780);
    };
    (0, import_react4.useEffect)(() => {
      const steps = calm ? [80, 380, 640] : [120, 820, 1500];
      const timers = steps.map((delay, index) => window.setTimeout(() => setPhase(index + 1), delay));
      const gate = window.setTimeout(() => setReady(true), calm ? 700 : 1900);
      return () => {
        timers.forEach((timer) => window.clearTimeout(timer));
        window.clearTimeout(gate);
      };
    }, [calm]);
    (0, import_react4.useEffect)(() => {
      if (ready) buttonRef.current?.focus();
    }, [ready]);
    const name = "THOMAS";
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pg-intro ${out ? "is-out" : ""} ${calm ? "is-calm" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": "THOMAS", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pg-intro-grid", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-corner tl", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-corner tr", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-corner bl", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-corner br", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pg-intro-stage", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: `pg-intro-mono ${phase >= 1 ? "is-on" : ""}`, "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "1080 \xD7 1350" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "24 FPS" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "V1 \xB7 A1" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h1", { className: "pg-intro-name", "aria-label": "THOMAS", children: Array.from(name).map((letter, index) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-letter", style: { ["--i"]: index }, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: letter }) }, index)) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pg-intro-line ${phase >= 2 ? "is-on" : ""}`, "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-rule" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-playhead" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: `pg-intro-sub ${phase >= 3 ? "is-on" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t.field }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-dot", "aria-hidden": "true", children: "\xB7" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: lang === "ar" ? "\u0645\u0635\u0631" : "Egypt" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            ref: buttonRef,
            type: "button",
            className: `pg-intro-enter ${ready ? "is-on" : ""}`,
            onClick: enter,
            disabled: !ready || progress < 100,
            tabIndex: ready ? 0 : -1,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: lang === "ar" ? "\u0627\u062F\u062E\u0644" : "Enter" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-enter-arrow", "aria-hidden": "true", children: "\u2197" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-enter-hint", children: t.soundOn })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pg-intro-foot", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-load", children: progress >= 100 ? t.introReady : t.introLoading }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pg-intro-bar", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { transform: `scaleX(${Math.max(0.04, Math.min(1, progress / 100))})` } }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "pg-intro-pct", "aria-hidden": "true", children: [
          Math.round(progress),
          "%"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "pg-intro-skip", onClick: enter, tabIndex: ready ? 0 : -1, children: t.introSkip })
    ] });
  }

  // src/Toolkit.tsx
  var import_react5 = __toESM(require_react());

  // src/pricing.ts
  var CURRENCY = { en: "EGP", ar: "\u062C.\u0645" };
  var PACKAGES = [
    {
      id: "poster",
      label: { en: "One poster", ar: "\u0628\u0648\u0633\u062A\u0631 \u0648\u0627\u062D\u062F" },
      from: 700,
      turnaround: { en: "2\u20133 days", ar: "\u0662\u2013\u0663 \u0623\u064A\u0627\u0645" },
      includes: {
        en: ["One frame, two directions to choose from", "The post at the size you post in", "The story cut to fit", "Two rounds of changes"],
        ar: ["\u0641\u0631\u064A\u0645 \u0648\u0627\u062D\u062F\u060C \u0648\u0627\u062A\u062C\u0627\u0647\u064A\u0646 \u062A\u062E\u062A\u0627\u0631 \u0645\u0646\u0647\u0645", "\u0627\u0644\u0628\u0648\u0633\u062A \u0628\u0627\u0644\u0645\u0642\u0627\u0633 \u0627\u0644\u0644\u064A \u0628\u062A\u0646\u0632\u0644 \u0628\u064A\u0647", "\u0627\u0644\u0633\u062A\u0648\u0631\u064A \u0645\u062A\u0642\u0637\u0651\u0639 \u0639\u0644\u0649 \u0642\u062F\u0651\u0647", "\u062A\u0639\u062F\u064A\u0644\u064A\u0646"]
      }
    },
    {
      id: "set",
      label: { en: "A set of posts", ar: "\u0645\u062C\u0645\u0648\u0639\u0629 \u0628\u0648\u0633\u062A\u0627\u062A" },
      from: 1800,
      turnaround: { en: "4\u20136 days", ar: "\u0664\u2013\u0666 \u0623\u064A\u0627\u0645" },
      includes: {
        en: ["Three to five frames that look like one family", "Every size each platform asks for", "A cover for the profile", "Three rounds of changes"],
        ar: ["\u0645\u0646 \u062A\u0644\u0627\u062A \u0644\u062E\u0645\u0633 \u0641\u0631\u064A\u0645\u0627\u062A \u0634\u0643\u0644\u0647\u0645 \u0639\u064A\u0644\u0629 \u0648\u0627\u062D\u062F\u0629", "\u0643\u0644 \u0645\u0642\u0627\u0633 \u0643\u0644 \u0645\u0646\u0635\u0629 \u0628\u062A\u0637\u0644\u0628\u0647", "\u063A\u0644\u0627\u0641 \u0644\u0644\u0628\u0631\u0648\u0641\u0627\u064A\u0644", "\u062A\u0644\u0627\u062A \u062A\u0639\u062F\u064A\u0644\u0627\u062A"]
      }
    },
    {
      id: "motion",
      label: { en: "A reel or motion piece", ar: "\u0631\u064A\u0644 \u0623\u0648 \u0645\u0648\u0634\u0646" },
      from: 1500,
      turnaround: { en: "3\u20135 days", ar: "\u0663\u2013\u0665 \u0623\u064A\u0627\u0645" },
      includes: {
        en: ["The frame designed first, then animated", "Cut for vertical and for feed", "Sound design, or your own track", "The project file on request"],
        ar: ["\u0627\u0644\u0641\u0631\u064A\u0645 \u0628\u064A\u062A\u0635\u0645\u0651\u0645 \u0627\u0644\u0623\u0648\u0644 \u0648\u0628\u0639\u062F\u064A\u0646 \u064A\u062A\u062D\u0631\u0651\u0643", "\u0645\u062A\u0642\u0637\u0651\u0639 \u0644\u0644\u0633\u062A\u0648\u0631\u064A \u0648\u0644\u0644\u0641\u064A\u062F", "\u062A\u0635\u0645\u064A\u0645 \u0635\u0648\u062A\u060C \u0623\u0648 \u062A\u0631\u0627\u0643 \u0628\u062A\u0627\u0639\u0643", "\u0645\u0644\u0641 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0644\u0648 \u0637\u0644\u0628\u062A\u0647"]
      }
    },
    {
      id: "identity",
      label: { en: "A full identity", ar: "\u0647\u0648\u064A\u0629 \u0643\u0627\u0645\u0644\u0629" },
      from: 6e3,
      turnaround: { en: "2\u20133 weeks", ar: "\u0662\u2013\u0663 \u0623\u0633\u0627\u0628\u064A\u0639" },
      includes: {
        en: ["Mark, type, colour and the rules that hold them", "Posters, packaging and social templates", "A moving version of the mark", "A file pack you can hand to any printer"],
        ar: ["\u0627\u0644\u0634\u0639\u0627\u0631 \u0648\u0627\u0644\u062E\u0637 \u0648\u0627\u0644\u0644\u0648\u0646 \u0648\u0627\u0644\u0642\u0648\u0627\u0639\u062F \u0627\u0644\u0644\u064A \u0628\u062A\u0645\u0633\u0643\u0647\u0645", "\u0628\u0648\u0633\u062A\u0631\u0627\u062A \u0648\u062A\u063A\u0644\u064A\u0641 \u0648\u0642\u0648\u0627\u0644\u0628 \u0633\u0648\u0634\u064A\u0627\u0644", "\u0646\u0633\u062E\u0629 \u0645\u062A\u062D\u0631\u0643\u0629 \u0645\u0646 \u0627\u0644\u0634\u0639\u0627\u0631", "\u0628\u0627\u0643\u062F\u062C \u0645\u0644\u0641\u0627\u062A \u062A\u0633\u0644\u0651\u0645\u0647 \u0644\u0623\u064A \u0645\u0637\u0628\u0639\u0629"]
      }
    }
  ];
  var WALLETS = [
    { id: "vodafone", name: "Vodafone Cash", number: "", note: { en: "Not set yet", ar: "\u0644\u0633\u0647 \u0645\u0634 \u0645\u062A\u0638\u0628\u0651\u0637" } },
    { id: "etisalat", name: "Etisalat Cash", number: "", note: { en: "Not set yet", ar: "\u0644\u0633\u0647 \u0645\u0634 \u0645\u062A\u0638\u0628\u0651\u0637" } },
    { id: "orange", name: "Orange Cash", number: "01225178945", note: { en: "", ar: "" } }
  ];
  var KEY = "thomas-settings";
  function defaultSettings() {
    const prices = {};
    for (const pack of PACKAGES) prices[pack.id] = pack.from;
    const usd2 = {};
    const wallets = {};
    for (const wallet of WALLETS) wallets[wallet.id] = wallet.number;
    return { prices, usd: usd2, wallets };
  }
  function loadSettings() {
    const base = defaultSettings();
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return {
        prices: { ...base.prices, ...saved.prices ?? {} },
        usd: { ...base.usd, ...saved.usd ?? {} },
        wallets: { ...base.wallets, ...saved.wallets ?? {} }
      };
    } catch {
      return base;
    }
  }
  function saveSettings(settings) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
    }
  }
  var SETTINGS_EVENT = "thomas-settings-changed";
  function usd(value, lang) {
    if (!value) return lang === "ar" ? "\u0627\u0644\u0633\u0639\u0631 \u0639\u0646\u062F \u0627\u0644\u0637\u0644\u0628" : "price on request";
    return lang === "ar" ? `${value} \u062F\u0648\u0644\u0627\u0631` : `$${value}`;
  }
  function money(value, lang) {
    const digits = new Intl.NumberFormat("en-US").format(value);
    const arabic = digits.replace(/[0-9]/g, (digit) => "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[Number(digit)]);
    return lang === "ar" ? `${arabic} ${CURRENCY.ar}` : `${digits} ${CURRENCY.en}`;
  }

  // src/Toolkit.tsx
  var import_jsx_runtime5 = __toESM(require_jsx_runtime());
  function Toolkit({ lang, open: open2, onClose, theme, setTheme, calm, setCalm, sound, setSound: setSound2, onHelp }) {
    const t = copy[lang];
    const [query, setQuery] = (0, import_react5.useState)("");
    const inputRef = (0, import_react5.useRef)(null);
    (0, import_react5.useEffect)(() => {
      if (!open2) return;
      setQuery("");
      inputRef.current?.focus();
      const onKey = (event) => {
        if (event.key === "Escape") {
          menuClose();
          onClose();
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [open2, onClose]);
    const go = (id) => {
      const element = document.getElementById(id);
      if (!element) return;
      tick();
      window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 6, behavior: "smooth" });
      onClose();
    };
    const current = () => {
      const id = location.hash.match(/p\d{2}/)?.[0];
      return posters.find((item) => item.id === id) ?? posters[0];
    };
    const tools = (0, import_react5.useMemo)(() => [
      { n: 1, group: "Go", label: "The archive", note: "Every poster, one world at a time", run: () => go("work") },
      { n: 2, group: "Go", label: "About", note: "The plain-words version", run: () => go("about") },
      { n: 3, group: "Go", label: "Video room", note: "Six cuts", run: () => go("motion") },
      { n: 4, group: "Go", label: "Process", note: "How a job runs", run: () => go("process") },
      { n: 5, group: "Go", label: "Request", note: "Prices, payment, brief", run: () => go("request") },
      { n: 6, group: "Go", label: "Contact", note: "WhatsApp, QR, share", run: () => go("contact") },
      { n: 7, group: "The page", label: lang === "ar" ? "Switch to English" : "\u0627\u0644\u062A\u0628\u062F\u064A\u0644 \u0644\u0644\u0639\u0631\u0628\u064A", note: "The whole page changes", run: () => {
        document.querySelector(".pg-pill-lang")?.click();
        onClose();
      } },
      { n: 8, group: "The page", label: "Day or night", note: `Now ${theme === "dark" ? "night" : "day"}`, run: () => setTheme(theme === "dark" ? "light" : "dark") },
      { n: 9, group: "The page", label: "Calm motion", note: calm ? "On" : "Off", run: () => setCalm(!calm) },
      { n: 10, group: "The page", label: "Sound", note: sound ? "On" : "Off", run: () => setSound2(!sound) },
      { n: 11, group: "The page", label: "Keyboard shortcuts", note: "Arrows, /, L, M, P, ?", run: () => {
        onClose();
        onHelp();
      } },
      { n: 12, group: "The page", label: "Back to the top", note: "Nothing lost", run: () => {
        tick();
        window.scrollTo({ top: 0, behavior: "smooth" });
        onClose();
      } },
      { n: 13, group: "Send", label: "Copy the link", note: siteUrl().replace(/^https?:\/\//, ""), run: async () => {
        await copyText(siteUrl());
        toast(t.shareCopied);
        onClose();
      } },
      { n: 14, group: "Send", label: "Share", note: "The phone share sheet, or copy", run: async () => {
        const nav = navigator;
        try {
          if (nav.share) await nav.share({ title: "THOMAS", url: siteUrl() });
          else {
            await copyText(siteUrl());
            toast(t.shareCopied);
          }
        } catch {
        }
        onClose();
      } },
      { n: 15, group: "Send", label: "Save my contact", note: "A card for their phone", run: () => {
        downloadText("thomas.vcf", vcard(lang), "text/vcard;charset=utf-8");
        toast(t.savedToast);
        onClose();
      } },
      { n: 16, group: "Send", label: "Print the one-pager", note: "One sheet, or a PDF", run: () => {
        onClose();
        window.setTimeout(() => window.print(), 240);
      } },
      { n: 17, group: "Send", label: "WhatsApp", note: "+20 127 959 5316", run: () => {
        window.open(waLink(lang === "ar" ? "\u0623\u0647\u0644\u0627\u064B \u062A\u0648\u0645\u0627\u0633\u060C \u0639\u0627\u064A\u0632 \u0623\u062A\u0643\u0644\u0645 \u0639\u0646 \u0634\u063A\u0644." : "Hi Thomas, I would like to talk about work."), "_blank", "noreferrer");
        onClose();
      } },
      { n: 18, group: "The archive", label: "Next poster", note: "Or the right arrow", run: () => {
        document.querySelectorAll(".pg-world-arrow")[1]?.click();
        onClose();
      } },
      { n: 19, group: "The archive", label: "Previous poster", note: "Or the left arrow", run: () => {
        document.querySelectorAll(".pg-world-arrow")[0]?.click();
        onClose();
      } },
      { n: 20, group: "The archive", label: "Search the work", note: "A name, a type, a word", run: () => {
        go("work");
        window.setTimeout(() => document.querySelector(".pg-search input")?.focus(), 700);
      } },
      { n: 21, group: "The archive", label: "Open the poster full screen", note: "Then Escape to close", run: () => {
        document.querySelector(".pg-world-zoom")?.click();
        onClose();
      } },
      { n: 22, group: "The archive", label: "Download the poster", note: "The file itself", run: () => {
        document.querySelectorAll(".pg-world-icon")[0]?.click();
        onClose();
      } },
      { n: 23, group: "The archive", label: "Copy the poster link", note: "Points at this one", run: () => {
        document.querySelectorAll(".pg-world-icon")[1]?.click();
        onClose();
      } },
      { n: 24, group: "Owner", label: "The owner panel", note: "Your own panel, behind your code", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 25, group: "Owner", label: "Prices and wallets", note: "Your numbers, saved on this device", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 26, group: "Owner", label: "A poster that writes its entry", note: "Pick the file, copy the block", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 27, group: "Owner", label: "Clients and quotes", note: "A list, and a price that adds up", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 28, group: "Owner", label: "Poster and caption in one go", note: "Image plus text file", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 29, group: "Writing", label: "Caption for the poster on screen", note: "English and Arabic, ready to paste", run: async () => {
        const poster = posters.find((item) => item.id === (location.hash.match(/p\d{2}/)?.[0] ?? posters[0].id)) ?? posters[0];
        const ar = posterAr[poster.id];
        await copyText(`${poster.title}

${poster.what}

${poster.width} \xD7 ${poster.height} \xB7 ${poster.format}

${ar ? `${ar.title}
${ar.what}` : ""}

Thomas \u2014 graphic design and motion`);
        toast("Caption copied");
      } },
      { n: 30, group: "Writing", label: "Alt text for the poster", note: "For screen readers and search", run: async () => {
        const poster = current();
        await copyText(`${poster.title} \u2014 ${poster.what}`);
        toast("Alt text copied");
      } },
      { n: 31, group: "Writing", label: "Hashtags", note: "A set that matches the work", run: async () => {
        await copyText("#graphicdesign #posterdesign #motiondesign #egypt #cairo #branding #socialmedia #designer");
        toast("Hashtags copied");
      } },
      { n: 32, group: "Writing", label: "Brief template", note: "The five questions you always ask", run: async () => {
        await copyText("1. What are you selling, in one sentence?\n2. Who has to stop and look at it?\n3. What size and where does it go?\n4. When do you need it, and what is the budget?\n5. Any files, references or brand rules I should have?");
        toast("Brief copied");
      } },
      { n: 33, group: "Files", label: "Filename for this poster", note: "Consistent, no spaces", run: async () => {
        const poster = current();
        const slug = poster.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        await copyText(`thomas-${slug}-${poster.width}x${poster.height}.jpg`);
        toast("Filename copied");
      } },
      { n: 34, group: "Files", label: "Spec sheet", note: "Size, ratio, materials", run: async () => {
        const poster = current();
        await copyText(`${poster.title}
Size: ${poster.width} \xD7 ${poster.height}
Format: ${poster.format}
Made from: ${poster.made}`);
        toast("Spec copied");
      } },
      { n: 35, group: "Files", label: "All poster titles", note: "One per line, numbered", run: async () => {
        await copyText(posters.map((poster, index) => `${String(index + 1).padStart(2, "0")}. ${poster.title}`).join("\n"));
        toast("List copied");
      } },
      { n: 36, group: "Money", label: "Rate card", note: "A text file you can send", run: () => {
        const settings = loadSettings();
        const lines = PACKAGES.map((pack) => `${pack.label.en} \u2014 from ${money(settings.prices[pack.id] ?? pack.from, "en")} \xB7 ${pack.turnaround.en}`);
        downloadText("thomas-rate-card.txt", `THOMAS \u2014 graphic design and motion
WhatsApp +20 127 959 5316

${lines.join("\n")}

Half to start, half on delivery.`);
        toast("Rate card downloaded");
      } },
      { n: 37, group: "Money", label: "Quote builder", note: "Package, rush, revisions", run: () => {
        document.querySelector(".pg-owner-open")?.click();
        toast("Quote builder is in the owner panel");
      } },
      { n: 38, group: "Money", label: "Invoice summary", note: "Job, price, payment method", run: async () => {
        const settings = loadSettings();
        const pack = PACKAGES[0];
        await copyText(`JOB: ${pack.label.en}
PRICE: ${money(settings.prices[pack.id] ?? pack.from, "en")}
PAID: Orange Cash ${settings.wallets.orange ?? ""}
TERMS: half to start, half on delivery
BY: Thomas \u2014 graphic design and motion`);
        toast("Invoice summary copied");
      } },
      { n: 39, group: "Colour", label: "Colours of the poster on screen", note: "Five hex values", run: () => {
        const chip = document.querySelector(".pg-swatch");
        if (chip) chip.click();
        else toast("Open the work section first");
      } },
      { n: 40, group: "Colour", label: "Copy the poster palette", note: "All five, comma separated", run: async () => {
        const hexes = [...document.querySelectorAll(".pg-swatch-hex")].map((node) => node.textContent);
        if (!hexes.length) {
          toast("Open the work section first");
          return;
        }
        await copyText(hexes.join(", "));
        toast("Palette copied");
      } },
      { n: 41, group: "The archive", label: "Go to poster by number", note: "Type a number in the prompt", run: () => {
        const answer = window.prompt("Poster number, 1 to " + posters.length);
        const index = Number(answer) - 1;
        if (Number.isFinite(index) && index >= 0 && index < posters.length) {
          document.querySelectorAll(".pg-dot")[index]?.click();
          go("work");
        }
      } },
      { n: 42, group: "The archive", label: "A random poster", note: "When you cannot choose", run: () => {
        const index = Math.floor(Math.random() * posters.length);
        document.querySelectorAll(".pg-dot")[index]?.click();
        go("work");
      } },
      { n: 43, group: "The archive", label: "Only one type of work", note: "Filters the wall by type", run: () => {
        go("work");
        window.setTimeout(() => document.querySelectorAll(".pg-filter")[1]?.click(), 700);
      } },
      { n: 44, group: "The archive", label: "Clear the filters", note: "Back to all of it", run: () => {
        go("work");
        window.setTimeout(() => document.querySelectorAll(".pg-filter")[0]?.click(), 700);
      } },
      { n: 45, group: "The page", label: "Contact block", note: "Name, number, what you do", run: async () => {
        await copyText("Thomas \u2014 graphic design and motion\nWhatsApp +20 127 959 5316\nPosters, brand graphics and the edits that move them.");
        toast("Contact block copied");
      } },
      { n: 46, group: "The page", label: "The QR link", note: "The address the code carries", run: async () => {
        await copyText(siteUrl());
        toast("Link copied");
      } },
      { n: 47, group: "The page", label: "Grid overlay", note: "A designer grid, on and off", run: () => {
        const root = document.querySelector(".pg-site");
        if (!root) return;
        root.classList.toggle("pg-grid-on");
      } },
      { n: 48, group: "The page", label: "Everything above, as one list", note: "A file of all the tools", run: () => {
        downloadText("thomas-toolkit.txt", "THOMAS toolkit\n\n" + [
          "1 The archive",
          "2 About",
          "3 Video room",
          "4 Process",
          "5 Request",
          "6 Contact",
          "7 Switch language",
          "8 Day or night",
          "9 Calm motion",
          "10 Sound",
          "11 Keyboard shortcuts",
          "12 Back to the top",
          "13 Copy the link",
          "14 Share",
          "15 Save my contact",
          "16 Print the one-pager",
          "17 WhatsApp",
          "18 Next poster",
          "19 Previous poster",
          "20 Search the work",
          "21 Open the poster full screen",
          "22 Download the poster",
          "23 Copy the poster link",
          "24 Owner panel",
          "25 Prices and wallets",
          "26 Poster that writes its entry",
          "27 Clients and quotes",
          "28 Poster and caption",
          "29 Caption for the poster",
          "30 Alt text",
          "31 Hashtags",
          "32 Brief template",
          "33 Filename",
          "34 Spec sheet",
          "35 All titles",
          "36 Rate card",
          "37 Quote builder",
          "38 Invoice summary",
          "39 Colours of the poster",
          "40 Copy the palette",
          "41 Poster by number",
          "42 Random poster",
          "43 Filter by type",
          "44 Clear filters",
          "45 Contact block",
          "46 The QR link",
          "47 Grid overlay",
          "48 This list"
        ].join("\n"));
        toast("Toolkit list downloaded");
      } },
      { n: 49, group: "Writing", label: "A post caption, short", note: "One line for a feed post", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        await copyText("" + poster.title + " \u2014 one frame, one idea.");
        toast("Copied");
      } },
      { n: 50, group: "Writing", label: "A story caption", note: "Fits a story sticker", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        await copyText("New work: " + poster.title + ". Swipe up.");
        toast("Copied");
      } },
      { n: 51, group: "Writing", label: "A reply to \u201Chow much?\u201D", note: "Says the price without a fight", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Posters start at 700 EGP, a set at 1,800, motion at 1,500. Tell me the deadline and I will give you an exact number today.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 52, group: "Writing", label: "A \u201Cnot available\u201D reply", note: "Polite, keeps the door open", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "I am booked until the end of the week. If you send the brief now I can start Monday and have it to you in three days.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 53, group: "Writing", label: "A follow-up message", note: "For a quiet client", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Hi \u2014 just checking you saw the frame. If anything needs changing, tell me and I will send a new version today.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 54, group: "Writing", label: "A delivery message", note: "What you send with the files", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Here are the files: the post, the story and the print file. Everything is named so you can find it. Tell me if you need another size.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 55, group: "Writing", label: "A thank-you note", note: "After a job lands", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Thank you \u2014 it was a good one to work on. If you post it, tag me and I will share it.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 56, group: "Writing", label: "Bio, 150 characters", note: "For any profile", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Thomas \u2014 graphic designer and motion editor. I make the poster, then make it move. Egypt, working worldwide.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 57, group: "Writing", label: "Bio, 300 characters", note: "For a site or a pitch", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Thomas is a graphic designer and motion editor working from Egypt. He designs posters, brand graphics and social campaigns, then animates the same frame so the video looks like the poster. Arabic and English.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 58, group: "Writing", label: "A one-line pitch", note: "For a cold message", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "I design posters and then animate them, so one idea works as a still and as a video.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 59, group: "Writing", label: "Arabic caption", note: "For the same poster", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        await copyText("" + (ar ? ar.title : poster.title) + " \u2014 \u062A\u0635\u0645\u064A\u0645 \u0648\u062A\u0646\u0641\u064A\u0630 \u062A\u0648\u0645\u0627\u0633.");
        toast("Copied");
      } },
      { n: 60, group: "Writing", label: "A question set for a new client", note: "Five things to ask", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "What are you selling? Who has to stop and look? What size and where? When do you need it? What is the budget?";
        await copyText(text);
        toast("Copied");
      } },
      { n: 61, group: "Files", label: "A folder name for this job", note: "Date first, then the client", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        await copyText("2026-" + poster.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
        toast("Copied");
      } },
      { n: 62, group: "Files", label: "A file naming rule", note: "The pattern you keep", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "thomas-{client}-{piece}-{width}x{height}-v{n}.jpg";
        await copyText(text);
        toast("Copied");
      } },
      { n: 63, group: "Files", label: "All sizes for one poster", note: "What to export", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "1080\xD71350 (4:5 feed)\n1080\xD71920 (story)\n1080\xD71080 (square)\n1200\xD7628 (link)\n2480\xD73508 (A4 print, 300dpi)";
        await copyText(text);
        toast("Copied");
      } },
      { n: 64, group: "Files", label: "Print checklist", note: "Before it goes to press", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "300dpi \xB7 CMYK \xB7 3mm bleed \xB7 crop marks on \xB7 text as outlines \xB7 black at 40/0/0/100 \xB7 PDF/X-4";
        await copyText(text);
        toast("Copied");
      } },
      { n: 65, group: "Files", label: "Social sizes, 2026", note: "The list you always look up", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Feed 1080\xD71350 \xB7 Story/Reel 1080\xD71920 \xB7 Square 1080\xD71080 \xB7 Profile 400\xD7400 \xB7 Cover 1500\xD7500";
        await copyText(text);
        toast("Copied");
      } },
      { n: 66, group: "Files", label: "A handover note", note: "For the client folder", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "In this folder: the post, the story, the print file with bleed, and the video with and without sound. Editable files on request.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 67, group: "Money", label: "A deposit message", note: "Half to start", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Half to start and half on delivery. Once the deposit lands I put you in the calendar and send the first frame in two days.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 68, group: "Money", label: "A rush surcharge note", note: "When it is needed tomorrow", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Under 48 hours is a rush: plus 35% on the package price.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 69, group: "Money", label: "A revisions rule", note: "So it does not drift", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Two rounds of changes are included. After that each round is 10% of the package price.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 70, group: "Money", label: "A price for a set of three", note: "The usual bundle", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Three posts that look like one family: 1,800 EGP, four to six days.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 71, group: "Money", label: "A retainer line", note: "For a monthly client", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Six posts a month, one video, priority turnaround: 9,000 EGP a month.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 72, group: "Money", label: "A payment reminder", note: "Gentle, second time", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "A small reminder about the balance on this job \u2014 the files are ready and go out as soon as it lands.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 73, group: "The archive", label: "Posters by type: count", note: "How many of each", run: async () => {
        const counts = posters.reduce((a, p) => {
          a[p.tag] = (a[p.tag] || 0) + 1;
          return a;
        }, {});
        await copyText(Object.entries(counts).map(([k, v]) => k + ": " + v).join("\n"));
        toast("Counts copied");
      } },
      { n: 74, group: "The archive", label: "The newest three", note: "Titles and links, ready to send", run: async () => {
        const newest = posters.slice(-3).reverse();
        await copyText(newest.map((poster) => `${poster.title} \u2014 ${siteUrl("#/work/" + poster.id)}`).join("\n"));
        toast("Three links copied");
      } },
      { n: 75, group: "The archive", label: "Copy the poster count", note: "For a message", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "36 posters, 6 cuts, one pair of hands.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 76, group: "The archive", label: "The Arabic title of this poster", note: "Ready to paste", run: async () => {
        const ar = posterAr[current().id];
        await copyText(ar ? ar.title : current().title);
        toast("Copied");
      } },
      { n: 77, group: "The archive", label: "The English title of this poster", note: "Ready to paste", run: async () => {
        await copyText(current().title);
        toast("Copied");
      } },
      { n: 78, group: "The archive", label: "Its dimensions only", note: "1080 \xD7 1350 style", run: async () => {
        await copyText(current().width + " \xD7 " + current().height);
        toast("Copied");
      } },
      { n: 79, group: "The page", label: "Turn the streak off", note: "For a quiet look", run: () => {
        document.querySelector(".pg-site")?.classList.toggle("pg-nostreak");
      } },
      { n: 80, group: "The page", label: "Turn the grain off", note: "For screenshots", run: () => {
        document.querySelector(".pg-site")?.classList.toggle("pg-nograin");
      } },
      { n: 81, group: "The page", label: "Wide layout", note: "Uses the whole screen", run: () => {
        document.querySelector(".pg-site")?.classList.toggle("pg-wide");
      } },
      { n: 82, group: "The page", label: "Compact type", note: "Smaller headings", run: () => {
        document.querySelector(".pg-site")?.classList.toggle("pg-compact");
      } },
      { n: 83, group: "The page", label: "Hide the rail", note: "Cleaner screenshots", run: () => {
        document.querySelector(".pg-site")?.classList.toggle("pg-norail");
      } },
      { n: 84, group: "The page", label: "Hide the rail", note: "Cleaner screenshots", run: () => {
        document.querySelector(".pg-site")?.classList.add("pg-norail");
        toast("Rail hidden");
      } },
      { n: 84, group: "The page", label: "Show the rail", note: "Back to normal", run: () => {
        document.querySelector(".pg-site")?.classList.remove("pg-norail");
        toast("Rail shown");
      } },
      { n: 85, group: "The page", label: "Copy the page title", note: "For a browser tab", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "THOMAS \u2014 graphic design and motion";
        await copyText(text);
        toast("Copied");
      } },
      { n: 86, group: "The page", label: "Copy the meta description", note: "For a link", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Posters, brand graphics and the edits that move them. Thomas, graphic designer and motion editor, working from Egypt.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 87, group: "The page", label: "The current address", note: "With the poster in it", run: async () => {
        await copyText(siteUrl());
        toast("Copied");
      } },
      { n: 88, group: "Owner", label: "Open the client list", note: "Saved on this device", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 89, group: "Owner", label: "Open the quote calculator", note: "Package, rush, revisions", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 90, group: "Owner", label: "Open the poster uploader", note: "Writes the entry for you", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 91, group: "Owner", label: "Open the rate card", note: "Prices you can send", run: () => {
        go("contact");
        window.setTimeout(() => document.querySelector(".pg-owner-open")?.click(), 700);
      } },
      { n: 92, group: "Owner", label: "Reset the saved prices", note: "Back to the defaults", run: () => {
        try {
          localStorage.removeItem("thomas-settings");
        } catch {
        }
        ;
        window.dispatchEvent(new Event("thomas-settings-changed"));
        toast("Prices reset");
      } },
      { n: 93, group: "Owner", label: "Copy the wallet block", note: "Orange Cash, ready to paste", run: async () => {
        const s = loadSettings();
        await copyText("Orange Cash: " + (s.wallets.orange || "not set"));
        toast("Copied");
      } },
      { n: 94, group: "Owner", label: "Copy the WhatsApp number", note: "International form", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "+201279595316";
        await copyText(text);
        toast("Copied");
      } },
      { n: 95, group: "Owner", label: "Copy the Arabic bio", note: "For an Arabic profile", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "\u062A\u0648\u0645\u0627\u0633 \u2014 \u0645\u0635\u0645\u0645 \u062C\u0631\u0627\u0641\u064A\u0643 \u0648\u0645\u0648\u0646\u062A\u064A\u0631 \u0645\u0648\u0634\u0646. \u0623\u0635\u0645\u0651\u0645 \u0627\u0644\u0628\u0648\u0633\u062A\u0631 \u0648\u0628\u0639\u062F\u064A\u0646 \u0623\u062E\u0644\u0651\u064A\u0647 \u064A\u062A\u062D\u0631\u0651\u0643.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 96, group: "Owner", label: "A \u201Cclosed for now\u201D line", note: "When you are full", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "I am not taking new work this week. Send the brief and I will come back to you the moment a slot opens.";
        await copyText(text);
        toast("Copied");
      } },
      { n: 97, group: "Owner", label: "A checklist for a new poster", note: "Before it goes on the wall", run: async () => {
        const poster = current();
        const ar = posterAr[poster.id];
        const text = "Title \xB7 type \xB7 what it is \xB7 size \xB7 format \xB7 made from \xB7 anything to flag \xB7 file named \xB7 alt text written";
        await copyText(text);
        toast("Copied");
      } },
      { n: 98, group: "Owner", label: "The whole toolkit as a file", note: "Everything above", run: () => {
        downloadText("thomas-toolkit.txt", document.querySelector(".pg-toolkit-list")?.textContent || "THOMAS toolkit");
        toast("List downloaded");
      } },
      { n: 100, group: "The page", label: "What this page can do", note: "The whole list, on screen", run: () => {
        toast(document.querySelectorAll(".pg-toolkit-item").length + " tools on this page");
      } },
      { n: 99, group: "Owner", label: "A poster entry, ready to paste", note: "Title, type, size, made from", run: async () => {
        const p0 = current();
        await copyText(JSON.stringify({ id: p0.id, title: p0.title, tag: p0.tag, what: p0.what, width: p0.width, height: p0.height, format: p0.format, made: p0.made }, null, 2));
        toast("Entry copied");
      } }
    ], [lang, theme, calm, sound, t.shareCopied, t.savedToast, onClose, onHelp, setTheme, setCalm, setSound2]);
    if (!open2) return null;
    const needle = query.trim().toLowerCase();
    const unique = tools.filter((tool, index, all) => all.findIndex((other) => other.label === tool.label) === index).slice(0, 100);
    const shown = (needle ? unique.filter((tool) => `${tool.label} ${tool.note} ${tool.group}`.toLowerCase().includes(needle)) : unique).slice().sort((a, b) => a.n - b.n);
    const groups = shown.reduce((acc, tool) => {
      acc[tool.group] = acc[tool.group] ?? [];
      acc[tool.group].push(tool);
      return acc;
    }, {});
    let counter = 0;
    const grouped = Object.entries(groups).map(([group, items]) => ({
      group,
      items: items.map((tool) => ({ tool, n: counter += 1 }))
    }));
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pg-toolkit", role: "dialog", "aria-modal": "true", "aria-label": "Toolkit", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pg-toolkit-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pg-toolkit-title", children: lang === "ar" ? "\u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u0623\u062F\u0648\u0627\u062A" : "Toolkit" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pg-toolkit-sub", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { dir: "ltr", children: [
            unique.length,
            " ",
            lang === "ar" ? "\u0623\u062F\u0627\u0629 \u0641\u064A \u0627\u0644\u0635\u0641\u062D\u0629" : "tools on this page"
          ] }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pg-sheet-close", onClick: () => {
          menuClose();
          onClose();
        }, "aria-label": t.closeLabel, children: "\u2715" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "input",
        {
          ref: inputRef,
          className: "pg-toolkit-search",
          value: query,
          onChange: (event) => setQuery(event.target.value),
          placeholder: lang === "ar" ? "\u062F\u0648\u0651\u0631 \u0639\u0644\u0649 \u0623\u062F\u0627\u0629" : "Find a tool",
          "aria-label": lang === "ar" ? "\u062F\u0648\u0651\u0631 \u0639\u0644\u0649 \u0623\u062F\u0627\u0629" : "Find a tool"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pg-toolkit-list", children: [
        grouped.map(({ group, items }) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pg-toolkit-group", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pg-toolkit-group-title", children: group }),
          items.map(({ tool, n }) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: "pg-toolkit-item",
              onClick: () => {
                click();
                tool.run();
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pg-toolkit-n", dir: "ltr", children: String(n).padStart(2, "0") }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pg-toolkit-label", children: tool.label }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pg-toolkit-note", children: tool.note })
              ]
            },
            tool.n
          ))
        ] }, group)),
        !shown.length && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pg-toolkit-empty", children: lang === "ar" ? "\u0645\u0641\u064A\u0634 \u0623\u062F\u0627\u0629 \u0628\u0627\u0644\u0627\u0633\u0645 \u062F\u0647." : "No tool by that name." })
      ] })
    ] });
  }

  // src/OwnerTools.tsx
  var import_react6 = __toESM(require_react());
  var import_jsx_runtime6 = __toESM(require_jsx_runtime());
  function OwnerTools({ lang }) {
    const [settings] = (0, import_react6.useState)(() => loadSettings());
    const [file, setFile] = (0, import_react6.useState)(null);
    const [title, setTitle] = (0, import_react6.useState)("");
    const [tag, setTag] = (0, import_react6.useState)("Identity");
    const [what, setWhat] = (0, import_react6.useState)("");
    const [clients, setClients] = (0, import_react6.useState)([]);
    const [clientName, setClientName] = (0, import_react6.useState)("");
    const [clientNote, setClientNote] = (0, import_react6.useState)("");
    const [pack, setPack] = (0, import_react6.useState)(0);
    const [rush, setRush] = (0, import_react6.useState)(false);
    const [revisions, setRevisions] = (0, import_react6.useState)(0);
    const [exportId, setExportId] = (0, import_react6.useState)(posters[0].id);
    (0, import_react6.useEffect)(() => {
      try {
        const raw = window.localStorage.getItem("thomas-clients");
        if (raw) setClients(JSON.parse(raw));
      } catch {
      }
    }, []);
    const saveClients = (next) => {
      setClients(next);
      try {
        window.localStorage.setItem("thomas-clients", JSON.stringify(next));
      } catch {
      }
    };
    const entry2 = (0, import_react6.useMemo)(() => {
      const id = (title || file?.name || "new-poster").toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "new-poster";
      return JSON.stringify({
        id,
        title: title || "Untitled",
        tag,
        what: what || "Written when it goes on the wall",
        width: file?.width ?? null,
        height: file?.height ?? null,
        format: file ? file.width === file.height ? "Square, 1:1" : file.width > file.height ? "Landscape" : "Portrait" : "",
        made: "",
        note: ""
      }, null, 2);
    }, [title, tag, what, file]);
    const quote = (0, import_react6.useMemo)(() => {
      const base = settings.prices[PACKAGES[pack].id] ?? PACKAGES[pack].from;
      const rushFee = rush ? Math.round(base * 0.35) : 0;
      const revisionFee = revisions * Math.round(base * 0.1);
      return { base, rushFee, revisionFee, total: base + rushFee + revisionFee };
    }, [settings, pack, rush, revisions]);
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pg-ot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pg-ot-block", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "pg-ot-title", children: "A poster that writes its own entry" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-ot-file", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "input",
            {
              type: "file",
              accept: "image/*",
              onChange: (event) => {
                const picked = event.target.files?.[0];
                if (!picked) return;
                const url = URL.createObjectURL(picked);
                const image = new Image();
                image.onload = () => {
                  setFile({ name: picked.name, width: image.naturalWidth, height: image.naturalHeight, url });
                  if (!title) setTitle(picked.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " "));
                  tick();
                };
                image.src = url;
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: file ? `${file.name} \u2014 ${file.width} \xD7 ${file.height}` : "Choose the poster file" })
        ] }),
        file && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { className: "pg-ot-thumb", src: file.url, alt: "" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pg-field-label", children: "Title" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: title, onChange: (event) => setTitle(event.target.value), placeholder: "Lantern" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pg-field-label", children: "Type" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: tag, onChange: (event) => setTag(event.target.value), placeholder: "Identity" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pg-field-label", children: "What it is" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: what, onChange: (event) => setWhat(event.target.value), placeholder: "One line a client understands" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("pre", { className: "pg-owner-code", children: entry2 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "pg-share-btn", onClick: async () => {
          tick();
          await copyText(entry2);
          toast("Entry copied");
        }, children: "Copy the entry" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pg-ot-block", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "pg-ot-title", children: "Clients" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pg-ot-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: clientName, onChange: (event) => setClientName(event.target.value), placeholder: "Name or brand" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: clientNote, onChange: (event) => setClientNote(event.target.value), placeholder: "What they asked for" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "pg-share-btn",
            onClick: () => {
              if (!clientName.trim()) return;
              saveClients([{ name: clientName.trim(), note: clientNote.trim() }, ...clients].slice(0, 60));
              setClientName("");
              setClientNote("");
              success();
            },
            children: "Save the client"
          }
        ),
        clients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "pg-ot-clients", children: clients.map((client, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: client.name }),
            client.note ? ` \u2014 ${client.note}` : ""
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: () => saveClients(clients.filter((_, i) => i !== index)), "aria-label": "Remove", children: "\u2715" })
        ] }, `${client.name}-${index}`)) }),
        clients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "pg-share-btn", onClick: async () => {
          await copyText(clients.map((client) => `${client.name}${client.note ? ` \u2014 ${client.note}` : ""}`).join("\n"));
          toast("List copied");
        }, children: "Copy the list" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pg-ot-block", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "pg-ot-title", children: "A quote that adds itself up" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pg-field-label", children: "Kind of work" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("select", { value: pack, onChange: (event) => setPack(Number(event.target.value)), children: PACKAGES.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: index, children: lang === "ar" ? item.label.ar : item.label.en }, item.id)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-ot-check", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { type: "checkbox", checked: rush, onChange: (event) => setRush(event.target.checked) }),
          " Rush, plus 35%"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pg-field-label", children: "Extra revision rounds" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { type: "number", min: 0, max: 9, value: revisions, onChange: (event) => setRevisions(Math.max(0, Number(event.target.value) || 0)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("ul", { className: "pg-ot-quote", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "Base" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: money(quote.base, lang) })
          ] }),
          rush && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "Rush" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: money(quote.rushFee, lang) })
          ] }),
          revisions > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "Revisions" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: money(quote.revisionFee, lang) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { className: "is-total", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "Total" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: money(quote.total, lang) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "pg-share-btn", onClick: async () => {
          const text = lang === "ar" ? `${PACKAGES[pack].label.ar}: ${money(quote.total, "ar")}${rush ? " (\u0645\u0633\u062A\u0639\u062C\u0644)" : ""}.` : `${PACKAGES[pack].label.en}: ${money(quote.total, "en")}${rush ? " (rush)" : ""}.`;
          await copyText(text);
          toast("Quote copied");
        }, children: "Copy the quote" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pg-ot-block", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "pg-ot-title", children: "Poster and caption in one go" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pg-field-label", children: "Poster" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("select", { value: exportId, onChange: (event) => setExportId(event.target.value), children: posters.map((item) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: item.id, children: item.title }, item.id)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "pg-share-btn", onClick: async () => {
          const poster = posters.find((item) => item.id === exportId) ?? posters[0];
          const link = document.createElement("a");
          link.href = poster.src;
          link.download = `thomas-${poster.id}.jpg`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          downloadText(`thomas-${poster.id}.txt`, `${poster.title}
${poster.tag} \xB7 ${poster.width} \xD7 ${poster.height} \xB7 ${poster.format}

${poster.what}

Made from: ${poster.made}

Thomas \u2014 graphic design and motion
+201279595316`);
          success();
          toast("Poster and caption downloaded");
        }, children: "Download both" })
      ] })
    ] });
  }

  // src/Book.tsx
  var import_react7 = __toESM(require_react());
  var import_jsx_runtime7 = __toESM(require_jsx_runtime());
  function Enquiry({ lang }) {
    const t = copy[lang];
    const [settings, setSettings] = (0, import_react7.useState)(() => typeof window === "undefined" ? { prices: {}, wallets: {} } : loadSettings());
    const [pack, setPack] = (0, import_react7.useState)(0);
    const [wait, setWait] = (0, import_react7.useState)(0);
    const [budget, setBudget] = (0, import_react7.useState)("");
    const [name, setName] = (0, import_react7.useState)("");
    const [note2, setNote] = (0, import_react7.useState)("");
    const [wallet, setWallet] = (0, import_react7.useState)("orange");
    const water = useWater(0.8);
    (0, import_react7.useEffect)(() => {
      const onChange = () => setSettings(loadSettings());
      window.addEventListener(SETTINGS_EVENT, onChange);
      return () => window.removeEventListener(SETTINGS_EVENT, onChange);
    }, []);
    const chosen = PACKAGES[pack];
    const price = settings.prices[chosen.id] ?? chosen.from;
    const wallets = (0, import_react7.useMemo)(() => [
      { id: "vodafone", name: "Vodafone Cash", number: settings.wallets.vodafone ?? "" },
      { id: "etisalat", name: "Etisalat Cash", number: settings.wallets.etisalat ?? "" },
      { id: "orange", name: "Orange Cash", number: settings.wallets.orange ?? "" }
    ], [settings]);
    const active = wallets.find((item) => item.id === wallet) ?? wallets[2];
    const message = (0, import_react7.useMemo)(() => {
      const lines = lang === "ar" ? [
        `\u0623\u0647\u0644\u0627\u064B \u062A\u0648\u0645\u0627\u0633\u060C \u0623\u0646\u0627 ${name.trim() || "\u2014"}.`,
        `\u0645\u062D\u062A\u0627\u062C: ${chosen.label.ar} (\u0628\u064A\u0628\u062F\u0623 \u0645\u0646 ${money(price, "ar")}).`,
        `\u0627\u0644\u0645\u064A\u0639\u0627\u062F: ${t.waits[wait]}.`,
        `\u0627\u0644\u0645\u064A\u0632\u0627\u0646\u064A\u0629 \u0627\u0644\u0644\u064A \u0641\u064A \u062F\u0645\u0627\u063A\u064A: ${budget.trim() || "\u2014"}.`,
        active.number ? `\u0647\u062D\u0648\u0651\u0644 \u0639\u0644\u0649 ${active.name}: ${active.number}.` : `\u0647\u062D\u0648\u0651\u0644 \u0639\u0644\u0649 ${active.name}\u060C \u0627\u0628\u0639\u062A\u0644\u064A \u0627\u0644\u0631\u0642\u0645.`,
        note2.trim() ? `\u0645\u0644\u0627\u062D\u0638\u0627\u062A: ${note2.trim()}` : ""
      ] : [
        `Hi Thomas, I'm ${name.trim() || "\u2014"}.`,
        `I need: ${chosen.label.en.toLowerCase()} (from ${money(price, "en")}).`,
        `When: ${t.waits[wait].toLowerCase()}.`,
        `Budget in mind: ${budget.trim() || "\u2014"}.`,
        active.number ? `I'll send the transfer by ${active.name} to ${active.number}.` : `I'd like to pay by ${active.name} \u2014 send me the number.`,
        note2.trim() ? `Notes: ${note2.trim()}` : ""
      ];
      return lines.filter(Boolean).join(lang === "ar" ? " " : "\n");
    }, [lang, name, chosen, price, wait, budget, active, note2, t.waits]);
    const send = () => {
      click();
      window.open(waLink(message), "_blank", "noreferrer");
    };
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("section", { className: "pg-request", id: "request", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "pg-kicker", children: t.requestKicker }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { className: "pg-h2", children: t.requestTitle }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "pg-lede", children: t.requestBody }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-enquiry", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-enquiry-main pg-water", ref: water, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-field-label", children: t.kindLabel }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "pg-packs", role: "group", "aria-label": t.kindLabel, children: PACKAGES.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
              "button",
              {
                type: "button",
                className: `pg-pack ${index === pack ? "is-on" : ""}`,
                "aria-pressed": index === pack,
                onClick: () => {
                  tick();
                  setPack(index);
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-pack-name", children: lang === "ar" ? item.label.ar : item.label.en }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "pg-pack-price", children: [
                    t.fromLabel,
                    " ",
                    money(settings.prices[item.id] ?? item.from, lang)
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-pack-usd", children: usd(settings.usd?.[item.id], lang) }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-pack-time", children: lang === "ar" ? item.turnaround.ar : item.turnaround.en })
                ]
              },
              item.id
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "pg-pack-includes", children: (lang === "ar" ? chosen.includes.ar : chosen.includes.en).map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-tick", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("svg", { viewBox: "0 0 12 12", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { d: "M2.4 6.3l2.4 2.4 4.8-5", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) }) }),
            item
          ] }, item)) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-field-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "pg-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-field-label", children: t.nameLabel }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: name, onChange: (event) => setName(event.target.value), placeholder: t.namePlaceholder })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "pg-field", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-field-label", children: t.priceLabel }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: budget, onChange: (event) => setBudget(event.target.value), placeholder: t.pricePlaceholder })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-field-label", children: t.waitLabel }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "pg-chips", children: t.waits.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "button",
              {
                type: "button",
                className: `pg-chip ${index === wait ? "is-on" : ""}`,
                "aria-pressed": index === wait,
                onClick: () => {
                  tick();
                  setWait(index);
                },
                children: item
              },
              item
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "pg-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-field-label", children: t.noteLabel }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("textarea", { value: note2, onChange: (event) => setNote(event.target.value), placeholder: t.notePlaceholder, rows: 3 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-field-label", children: t.payLabel }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "pg-wallets", children: wallets.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: `pg-wallet ${item.number ? "is-set" : "is-unset"} ${wallet === item.id ? "is-on" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "pg-wallet-pick", onClick: () => {
                tick();
                setWallet(item.id);
              }, "aria-pressed": wallet === item.id, children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-wallet-dot", "aria-hidden": "true" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-wallet-name", children: item.name })
              ] }),
              item.number ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "button",
                {
                  type: "button",
                  className: "pg-wallet-number",
                  onClick: async () => {
                    tick();
                    await copyText(item.number);
                    toast(t.numberCopied);
                  },
                  title: t.copyNumber,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { dir: "ltr", children: item.number }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("rect", { x: "5.5", y: "2.5", width: "8", height: "9", rx: "1.4", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }),
                      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { d: "M10.5 13.5H3.5a1 1 0 0 1-1-1v-7", fill: "none", stroke: "currentColor", strokeWidth: "1.2" })
                    ] })
                  ]
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "pg-wallet-unset", children: t.notSet })
            ] }, item.id)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-enquiry-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "pg-btn pg-btn-solid", onClick: send, children: [
              t.requestCta,
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { "aria-hidden": "true", children: "\u2197" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "pg-share-btn", onClick: async () => {
              tick();
              await copyText(message);
              toast(t.messageCopied);
              success();
            }, children: t.copyMessage })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "pg-hint", children: t.requestHint }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "pg-hint pg-hint-fallback", children: t.noWhatsApp })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("aside", { className: "pg-enquiry-side", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-side-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "pg-side-title", children: t.sendTitle }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "pg-side-list", children: t.sendItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: item }, item)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "pg-side-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "pg-side-title", children: t.nextTitle }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ol", { className: "pg-side-list pg-side-steps", children: t.nextItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: item }, item)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "pg-side-note", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: t.payNote }) })
        ] })
      ] })
    ] }) });
  }

  // src/App.tsx
  var import_jsx_runtime8 = __toESM(require_jsx_runtime());
  var MASKED = false;
  var PORTRAITS = [
    { src: print_night_default, mask: null, slot: "main", alt: "Thomas at night in front of a lit tower, looking up" },
    { src: print_green_default, mask: portrait_green_default, slot: "a", alt: "Thomas in a green hoodie" },
    { src: print_denim_default, mask: portrait_dark_default, slot: "b", alt: "Thomas in a denim jacket" }
  ];
  var CLIPS = [
    { src: c1_default, poster: c1_default2 },
    { src: c2_default, poster: c2_default2 },
    { src: c3_default, poster: c3_default2 },
    { src: c4_default, poster: c4_default2 },
    { src: c5_default, poster: c5_default2 },
    { src: c6_default, poster: c6_default2 }
  ];
  var TOOLS = [
    { mono: "Ps", name: "Photoshop", colour: "#31a8ff" },
    { mono: "Ai", name: "Illustrator", colour: "#ff9a00" },
    { mono: "Pr", name: "Premiere Pro", colour: "#ea77ff" },
    { mono: "Ae", name: "After Effects", colour: "#9999ff" },
    { mono: "Lr", name: "Lightroom", colour: "#31a8ff" },
    { mono: "Fg", name: "Figma", colour: "#f24e1e" },
    { mono: "Cv", name: "Canva", colour: "#00c4cc" }
  ];
  var OWNER_HASH = "dec7380c526dea9566ae9678eb17df6daa5b2b3a672969f1657727d1bbdc9487";
  var OWNER_TRIES = { count: 0, until: 0 };
  function App() {
    const [lang, setLang] = (0, import_react8.useState)(() => {
      try {
        const saved = window.localStorage.getItem("thomas-lang");
        return saved === "ar" ? "ar" : "en";
      } catch {
        return "en";
      }
    });
    const t = copy[lang];
    (0, import_react8.useEffect)(() => {
      const root = document.documentElement;
      root.lang = lang;
      root.dir = t.dir;
      try {
        window.localStorage.setItem("thomas-lang", lang);
      } catch {
      }
    }, [lang, t.dir]);
    const [sound, setSoundState] = (0, import_react8.useState)(true);
    const [entered, setEntered] = (0, import_react8.useState)(false);
    const [calm, setCalm] = (0, import_react8.useState)(() => {
      try {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      } catch {
        return false;
      }
    });
    const [progress, setProgress] = (0, import_react8.useState)(6);
    const [menu, setMenu] = (0, import_react8.useState)(false);
    const [theme, setTheme] = (0, import_react8.useState)("dark");
    useMotion(lang, sound);
    const [help, setHelp] = (0, import_react8.useState)(false);
    const [toolkit, setToolkit] = (0, import_react8.useState)(false);
    const [scrollY, setScrollY] = (0, import_react8.useState)(0);
    const sections = [
      { id: "work", label: t.navWork },
      { id: "about", label: t.navAbout },
      { id: "motion", label: t.navVideo },
      { id: "process", label: t.navProcess },
      { id: "contact", label: t.navContact }
    ];
    (0, import_react8.useEffect)(() => {
      const onScroll = () => setScrollY(window.scrollY);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      return () => window.removeEventListener("scroll", onScroll);
    }, []);
    (0, import_react8.useEffect)(() => {
      const onKey = (event) => {
        const target = event.target;
        if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
        if (event.key === "?") {
          setHelp((value) => !value);
        }
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          const arrows = document.querySelectorAll(".pg-world-arrow");
          if (arrows.length === 2) {
            const index = event.key === "ArrowRight" ? 1 : 0;
            arrows[index].click();
          }
        }
        if (event.key === "/") {
          event.preventDefault();
          document.querySelector(".pg-search input")?.focus();
        }
        if (event.key.toLowerCase() === "l") setLang((value) => value === "ar" ? "en" : "ar");
        if (event.key.toLowerCase() === "m") setSoundState((value) => !value);
        if (event.key.toLowerCase() === "p") {
          event.preventDefault();
          window.print();
        }
        if (event.key.toLowerCase() === "t") setToolkit((value) => !value);
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);
    (0, import_react8.useEffect)(() => {
      const urls = [hero_portrait_default, c1_default2, c2_default2, c3_default2, c4_default2, c5_default2, c6_default2];
      let done = 0;
      const step = () => {
        done += 1;
        setProgress(Math.round(done / urls.length * 100));
      };
      urls.forEach((url) => {
        const image = new Image();
        image.onload = step;
        image.onerror = step;
        image.src = url;
      });
    }, []);
    const enterSite = async () => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const image = new Image();
          image.src = hero_portrait_default;
          if (typeof image.decode === "function") await image.decode();
          break;
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 260));
        }
      }
      setEntered(true);
    };
    (0, import_react8.useEffect)(() => {
      const match = /^#\/work\/(p\d{2})$/.exec(window.location.hash);
      if (!match) return;
      let tries = 0;
      const jump = () => {
        const intro = document.querySelector(".pg-intro");
        const target = document.getElementById("work");
        if (!intro && target) {
          window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 6);
          return;
        }
        if (tries < 20) {
          tries += 1;
          window.setTimeout(jump, 200);
        }
      };
      jump();
    }, [entered]);
    (0, import_react8.useEffect)(() => {
      document.body.style.overflow = entered ? "" : "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }, [entered]);
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: `th-site pg-site ${theme === "light" ? "pg-light" : ""} ${calm ? "pg-calm" : ""}`, dir: t.dir, children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("a", { className: "pg-skip", href: "#work", children: t.skipToContent }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-grain", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-flow", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-press", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(SideProgress, { progress: scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-halo", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-progress", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        TopBar,
        {
          lang,
          setLang,
          sound,
          setSound: setSoundState,
          onMenu: () => {
            menuOpen();
            setMenu(true);
          },
          onTools: () => setToolkit(true),
          theme,
          setTheme,
          calm,
          setCalm
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Hero, { lang }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(About, { lang }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Archive, { lang, calm }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Motes, { count: 110 }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Motion, { lang }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Process, { lang }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Enquiry, { lang }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Contact, { lang }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Toasts, {}),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(ChapterRail, { lang, items: sections }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(HelpOverlay, { lang, open: help, onClose: () => setHelp(false) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        Toolkit,
        {
          lang,
          open: toolkit,
          onClose: () => setToolkit(false),
          theme,
          setTheme,
          calm,
          setCalm,
          sound,
          setSound: setSoundState,
          onHelp: () => setHelp(true)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(FloatingWhatsApp, { lang, show: entered && scrollY > 700 }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(BackToTop, { lang, show: scrollY > 900, progress: scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        MobileMenu,
        {
          lang,
          open: menu,
          onClose: () => setMenu(false),
          items: sections,
          theme,
          setTheme,
          motion: calm ? "calm" : "full",
          setMotion: (value) => setCalm(value === "calm"),
          sound,
          setSound: setSoundState,
          onHelp: () => {
            setMenu(false);
            setHelp(true);
          }
        }
      ),
      !entered && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Intro, { lang, progress, calm, onDone: () => {
        enterSite();
      } })
    ] });
  }
  function PullWord({ text, lang }) {
    if (lang === "ar") return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-pull", "aria-label": text, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", style: { ["--i"]: 0 }, children: text }) });
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-pull", "aria-label": text, children: Array.from(text).map((char, index) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", style: { ["--i"]: index }, children: char === " " ? "\xA0" : char }, index)) });
  }
  function useMotion(lang, sound) {
    (0, import_react8.useEffect)(() => {
      setSound(sound);
    }, [sound]);
    (0, import_react8.useEffect)(() => {
      const list = ".pg-kicker,.pg-h2,.pg-h3,.pg-lede,.pg-dock,.pg-clips,.pg-motion-note,.pg-foot,.pg-tools,.pg-form,.pg-preview,.pg-hero-inner > *, .pg-worlds-head";
      const nodes = Array.from(document.querySelectorAll(list));
      nodes.forEach((node, index) => {
        node.classList.add("pg-reveal");
        node.style.setProperty("--d", `${index % 5 * 80}ms`);
      });
      if (!("IntersectionObserver" in window)) {
        nodes.forEach((node) => node.classList.add("is-in"));
        return;
      }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry2) => {
          if (entry2.isIntersecting) {
            entry2.target.classList.add("is-in");
            io.unobserve(entry2.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
      nodes.forEach((node) => {
        if (!node.classList.contains("is-in")) io.observe(node);
      });
      return () => io.disconnect();
    }, [lang]);
    (0, import_react8.useEffect)(() => {
      const root = document.querySelector(".pg-site");
      if (!root) return;
      let tx = 0, ty = 0, x = 0, y = 0, frame = 0, running = false;
      const step = () => {
        x += (tx - x) * 0.075;
        y += (ty - y) * 0.075;
        root.style.setProperty("--px", x.toFixed(4));
        root.style.setProperty("--py", y.toFixed(4));
        if (Math.abs(tx - x) > 8e-4 || Math.abs(ty - y) > 8e-4) {
          frame = window.requestAnimationFrame(step);
        } else {
          running = false;
        }
      };
      const push2 = (px, py) => {
        tx = px;
        ty = py;
        if (!running) {
          running = true;
          frame = window.requestAnimationFrame(step);
        }
      };
      const onMove = (event) => {
        push2(event.clientX / window.innerWidth * 2 - 1, event.clientY / window.innerHeight * 2 - 1);
      };
      const onTouch = (event) => {
        const touch = event.touches[0];
        if (touch) push2(touch.clientX / window.innerWidth * 2 - 1, touch.clientY / window.innerHeight * 2 - 1);
      };
      const onLeave = () => push2(0, 0);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("pointerleave", onLeave);
        if (frame) window.cancelAnimationFrame(frame);
      };
    }, []);
    (0, import_react8.useEffect)(() => {
      const sections = Array.from(document.querySelectorAll(".pg-site section, .pg-site footer"));
      if (!sections.length || !("IntersectionObserver" in window)) return;
      const observer = new IntersectionObserver((entries) => {
        for (const entry2 of entries) entry2.target.classList.toggle("is-live", entry2.isIntersecting);
      }, { rootMargin: "10% 0px" });
      sections.forEach((section) => observer.observe(section));
      return () => observer.disconnect();
    }, [lang]);
    (0, import_react8.useEffect)(() => {
      const bar = document.querySelector(".pg-progress");
      const media = document.querySelector(".pg-hero-media");
      let frame = 0;
      const update = () => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        if (bar) bar.style.transform = `scaleX(${progress})`;
        if (media) media.style.setProperty("--sy", `${Math.min(70, window.scrollY * 0.09)}px`);
      };
      const onScroll = () => {
        if (!frame) frame = window.requestAnimationFrame(update);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      update();
      return () => {
        window.removeEventListener("scroll", onScroll);
        if (frame) window.cancelAnimationFrame(frame);
      };
    }, []);
    (0, import_react8.useEffect)(() => {
      let frame = 0;
      const ease = (t) => t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
      const travel2 = (target) => {
        const start = window.scrollY;
        const delta = target - start;
        const length = Math.min(1500, 620 + Math.abs(delta) * 0.45);
        const from = performance.now();
        if (frame) window.cancelAnimationFrame(frame);
        const step = (now) => {
          const t = Math.min(1, (now - from) / length);
          window.scrollTo(0, start + delta * ease(t));
          if (t < 1) frame = window.requestAnimationFrame(step);
        };
        frame = window.requestAnimationFrame(step);
      };
      const onClick = (event) => {
        const link = event.target?.closest?.('a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute("href") || "";
        const target = id === "#top" ? document.getElementById("top") : document.querySelector(id);
        if (!target) return;
        event.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 6;
        travel2(Math.max(0, top));
        if (history.replaceState) history.replaceState(null, "", id);
      };
      document.addEventListener("click", onClick);
      return () => {
        document.removeEventListener("click", onClick);
        if (frame) window.cancelAnimationFrame(frame);
      };
    }, []);
    (0, import_react8.useEffect)(() => {
      const onDown = (event) => {
        const el = event.target;
        if (!el || !el.closest) return;
        if (el.closest(".pg-dots, .pg-arrows, .pg-world-arrow, .pg-dot")) {
          tick();
          return;
        }
        if (el.closest('a[href^="#"]')) return;
        if (el.closest(".pg-social")) return;
        if (el.closest(".pg-btn, .pg-pill, .pg-owner-open, .pg-clip")) click();
      };
      const onOver = (event) => {
        const el = event.target;
        const host = el && el.closest ? el.closest(".pg-social, .pg-btn") : null;
        if (!host) return;
        const from = event.relatedTarget;
        if (from && host.contains(from)) return;
        hover();
      };
      const press = document.querySelector(".pg-press");
      const onPress = (event) => {
        const root = document.querySelector(".pg-site");
        if (!root || !press) return;
        root.style.setProperty("--touch-x", `${event.clientX}px`);
        root.style.setProperty("--touch-y", `${event.clientY}px`);
        press.classList.remove("is-on");
        void press.offsetWidth;
        press.classList.add("is-on");
      };
      document.addEventListener("pointerdown", onPress, { passive: true });
      document.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      return () => {
        document.removeEventListener("pointerdown", onDown);
        document.removeEventListener("pointerdown", onPress);
        document.removeEventListener("pointerover", onOver);
      };
    }, []);
  }
  var SOCIAL_MARKS = {
    Instagram: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("rect", { x: "2.2", y: "2.2", width: "11.6", height: "11.6", rx: "3.4", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("circle", { cx: "8", cy: "8", r: "2.9", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("circle", { cx: "11.7", cy: "4.4", r: ".95", fill: "currentColor" })
    ] }),
    TikTok: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M9.4 2.2v7.1a2.4 2.4 0 1 1-2.4-2.4", fill: "none", stroke: "currentColor", strokeWidth: "1.25", strokeLinecap: "round" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M9.4 3.1c.5 1.5 1.7 2.4 3.3 2.5", fill: "none", stroke: "currentColor", strokeWidth: "1.25", strokeLinecap: "round" })
    ] }),
    Facebook: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M9.6 14V8.6h1.9l.3-2.2H9.6V5.1c0-.6.2-1 1-1h1.2V2.2c-.5-.1-1.2-.15-1.9-.15-1.9 0-3.1 1.1-3.1 3.1v1.25H4.9v2.2h1.9V14z", fill: "currentColor" }) })
  };
  function TopBar({ lang, setLang, sound, setSound: setSound2, onMenu, onTools, theme, setTheme, calm, setCalm }) {
    const t = copy[lang];
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("header", { className: "pg-bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("a", { className: "pg-mark", href: "#top", "aria-label": "THOMAS", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-mark-1", children: "THOMAS" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-mark-2", children: "DESIGNS" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("nav", { className: "pg-nav", "aria-label": "Sections", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("a", { href: "#work", children: t.navWork }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("a", { href: "#about", children: t.navAbout }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("a", { href: "#motion", children: t.navVideo }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("a", { href: "#contact", children: t.navContact })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-bar-right", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: `pg-pill pg-pill-sound ${sound ? "is-on" : ""}`,
            onClick: () => {
              const next = !sound;
              setSound2(next);
              if (next) window.setTimeout(tick, 90);
            },
            "aria-pressed": sound,
            "aria-label": sound ? t.soundOn : t.soundOff,
            title: sound ? t.soundOn : t.soundOff,
            children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M2 6h2.4L7.6 3.4v9.2L4.4 10H2z", fill: "currentColor" }),
              sound ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("g", { fill: "none", stroke: "currentColor", strokeWidth: "1.2", strokeLinecap: "round", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M10 5.6a3.4 3.4 0 0 1 0 4.8" }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M12 3.6a6.2 6.2 0 0 1 0 8.8" })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("path", { d: "M10.4 6.2l3.4 3.4M13.8 6.2l-3.4 3.4", fill: "none", stroke: "currentColor", strokeWidth: "1.2", strokeLinecap: "round" })
            ] })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "pg-pill pg-pill-tools", onClick: onTools, "aria-label": "Toolkit", title: "Toolkit", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "pg-tools-grid", "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", {})
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "pg-pill pg-pill-theme", onClick: () => {
          themeShift(theme === "dark");
          setTheme(theme === "dark" ? "light" : "dark");
        }, "aria-label": theme === "dark" ? t.themeLight : t.themeDark, title: theme === "dark" ? t.themeLight : t.themeDark, children: theme === "dark" ? "\u263E" : "\u2600" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: `pg-pill pg-pill-motion ${calm ? "" : "is-on"}`, onClick: () => setCalm(!calm), "aria-pressed": !calm, "aria-label": calm ? t.motionFull : t.motionCalm, title: calm ? t.motionFull : t.motionCalm, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: calm ? "\u2248" : "\u224B" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "pg-pill pg-pill-menu", onClick: onMenu, "aria-label": t.menuLabel, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "pg-menu-lines", "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("i", {})
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: "pg-pill pg-pill-lang",
            onClick: () => setLang(lang === "ar" ? "en" : "ar"),
            lang: lang === "ar" ? "en" : "ar",
            children: t.langSwitch
          }
        )
      ] })
    ] });
  }
  var SOCIALS = [
    { name: "Instagram", key: "ig", colour: "#e1306c", href: () => "https://www.instagram.com/tommyiir/" },
    { name: "TikTok", key: "tt", colour: "#25f4ee", href: () => "https://www.tiktok.com/@tomcruisb" },
    { name: "Facebook", key: "fb", colour: "#1877f2", href: () => "https://www.facebook.com/share/18nek4R674/" }
  ];
  function Hero({ lang }) {
    const t = copy[lang];
    const message = lang === "ar" ? "\u0623\u0647\u0644\u0627\u064B \u062A\u0648\u0645\u0627\u0633\u060C \u0634\u0641\u062A \u0627\u0644\u0645\u0648\u0642\u0639 \u0648\u0639\u0627\u064A\u0632 \u0623\u062A\u0643\u0644\u0645 \u0639\u0646 \u0634\u063A\u0644." : "Hi Thomas, I saw your site and I would like to talk about work.";
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "pg-hero", id: "top", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-hero-media", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("img", { src: hero_portrait_default, alt: lang === "ar" ? "\u062A\u0648\u0645\u0627\u0633 \u0648\u0627\u0642\u0641 \u062C\u0646\u0628 \u0628\u0648\u0633\u062A\u0631 \u0623\u0641\u0646\u062C\u0631\u0632" : "Thomas standing beside an Avengers poster" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-hero-shade", "aria-hidden": "true" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-props", "aria-hidden": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(TimelineProp, { className: "pg-prop pg-prop-timeline" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(LayersProp, { className: "pg-prop pg-prop-layers" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(PenProp, { className: "pg-prop pg-prop-pen" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-hero-inner", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-eyebrow", children: t.eyebrow }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h1", { className: "pg-name", children: t.heroName }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-hero-line", children: t.heroLine }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-hero-cta", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("a", { className: "pg-btn pg-btn-solid", href: "#work", children: [
            t.ctaWork,
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: "\u2197" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("a", { className: "pg-btn pg-btn-glass", href: waLink(message), target: "_blank", rel: "noreferrer", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(PullWord, { text: t.ctaWhats, lang }),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: "\u2197" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Availability, { lang }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "pg-socials", children: SOCIALS.map((social, index) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
          "a",
          {
            className: `pg-social pg-social-${social.key}`,
            style: { ["--s"]: index, ["--brand"]: social.colour },
            href: social.href(message),
            target: "_blank",
            rel: "noreferrer",
            onClick: () => {
              if (social.key === "ig") soundInstagram();
              if (social.key === "tt") soundTikTok();
              if (social.key === "fb") soundFacebook();
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-s-mark", "aria-hidden": "true", children: SOCIAL_MARKS[social.name] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "pg-s-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-s-a", children: social.name }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-s-b", "aria-hidden": "true", children: social.name })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-s-arrow", "aria-hidden": "true", children: "\u2197" })
            ]
          },
          social.name
        )) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-scroll", "aria-hidden": "true", children: t.scroll })
    ] });
  }
  function About({ lang }) {
    const t = copy[lang];
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("section", { className: "pg-about", id: "about", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-kicker", children: t.aboutKicker }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "pg-h2", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Letters, { text: t.aboutTitle, lang }) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-lede", children: t.aboutLede }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Stats, { lang }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-about-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-about-text", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: t.aboutP1 }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: t.aboutP2 }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: t.aboutP3 }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("dl", { className: "pg-facts", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dt", { children: t.factBased }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dd", { children: t.factBasedValue })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dt", { children: t.factWorking }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dd", { children: t.factWorkingValue })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dt", { children: t.factStarted }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dd", { children: t.factStartedValue })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dt", { children: t.factLanguages }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dd", { children: t.factLanguagesValue })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-portraits", children: [
          PORTRAITS.map((portrait) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("figure", { className: `pg-print pg-print-${portrait.slot} ${MASKED && portrait.mask ? "is-cutout" : ""}`, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("img", { src: MASKED && portrait.mask ? portrait.mask : portrait.src, alt: portrait.alt, loading: "lazy" }) }, portrait.slot)),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-print-tag", "aria-hidden": "true", children: "THOMAS \u2014 2026" })
        ] })
      ] })
    ] }) });
  }
  function Clip({ clip, index, lang, labels }) {
    const ref = (0, import_react8.useRef)(null);
    const [loud, setLoud] = (0, import_react8.useState)(false);
    (0, import_react8.useEffect)(() => {
      const element = ref.current;
      if (!element) return;
      element.muted = !loud;
      if (loud) {
        const play = element.play();
        if (play && typeof play.catch === "function") play.catch(() => void 0);
      }
    }, [loud]);
    const figureRef = (0, import_react8.useRef)(null);
    (0, import_react8.useEffect)(() => {
      const element = figureRef.current;
      const video = ref.current;
      if (!element || !video || !("IntersectionObserver" in window)) return;
      const observer = new IntersectionObserver((entries) => {
        for (const entry2 of entries) {
          if (entry2.isIntersecting) {
            const play = video.play();
            if (play && play.catch) play.catch(() => void 0);
          } else video.pause();
        }
      }, { rootMargin: "120px" });
      observer.observe(element);
      return () => observer.disconnect();
    }, []);
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
      "figure",
      {
        ref: figureRef,
        className: `pg-clip ${loud ? "is-loud" : ""}`,
        onClick: () => setLoud((current) => !current),
        role: "button",
        tabIndex: 0,
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setLoud((current) => !current);
          }
        },
        "aria-label": `${labels[loud ? 0 : 1]} ${index + 1}`,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("video", { ref, src: clip.src, poster: clip.poster, muted: true, loop: true, playsInline: true, autoPlay: true, preload: "metadata" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-clip-index", children: String(index + 1).padStart(2, "0") }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-clip-sound", "aria-hidden": "true", children: loud ? labels[0] : labels[1] })
        ]
      }
    );
  }
  function Archive({ lang, calm }) {
    const t = copy[lang];
    const dockRef = (0, import_react8.useRef)(null);
    const [tool, setTool] = (0, import_react8.useState)(-1);
    const dockGlass = useGlass(dockRef, tool < 0 ? 0 : tool);
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "pg-archive", id: "archive", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Posters, { lang, calm }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "pg-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-tools", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-kicker", children: t.toolsKicker }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h3", { className: "pg-h3", children: t.toolsTitle }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-tools-note", children: t.toolsNote }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-dock-wrap", ref: dockRef, onPointerLeave: () => setTool(-1), children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-glass pg-glass-tool", style: { ...dockGlass, opacity: tool < 0 ? 0 : 1 }, "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("ul", { className: "pg-dock", children: TOOLS.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
            "li",
            {
              "data-glass": true,
              className: "pg-tool",
              onPointerEnter: () => setTool(index),
              style: { ["--tool"]: item.colour, ["--d"]: `${(index * 0.85).toFixed(2)}s` },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-tool-mono", "aria-hidden": "true", children: item.mono }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-tool-name", children: item.name })
              ]
            },
            item.mono
          )) })
        ] })
      ] }) })
    ] });
  }
  function Motion({ lang }) {
    const t = copy[lang];
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("section", { className: "pg-motion", id: "motion", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-kicker", children: t.motionKicker }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "pg-h2", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Letters, { text: t.motionTitle, lang }) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-lede", children: t.motionBody }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "pg-clip-rail pg-clip-grid", children: CLIPS.map((clip, index) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Clip, { clip, index, lang, labels: [t.soundOn, t.soundOff] }, index)) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-motion-note", children: t.motionNote })
    ] }) });
  }
  function Contact({ lang }) {
    const t = copy[lang];
    const message = lang === "ar" ? "\u0623\u0647\u0644\u0627\u064B \u062A\u0648\u0645\u0627\u0633\u060C \u0639\u0627\u064A\u0632 \u0623\u062A\u0643\u0644\u0645 \u0639\u0646 \u0634\u063A\u0644." : "Hi Thomas, I would like to talk about work.";
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("footer", { className: "pg-contact", id: "contact", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-kicker", children: t.contactKicker }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "pg-h2", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Letters, { text: t.contactTitle, lang }) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-lede", children: t.contactBody }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("a", { className: "pg-btn pg-btn-solid", href: waLink(message), target: "_blank", rel: "noreferrer", children: [
        t.contactCta,
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: "\u2197" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-contact-tools", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(QRCard, { lang }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-contact-share", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-contact-share-title", children: t.shareTitle }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(ShareRow, { lang }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(PrintButton, { lang, wide: true }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-contact-print-hint", children: t.printHint })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-foot", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "THOMAS \xB7 DESIGNS" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Owner, {}),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\xA9 2026" })
      ] })
    ] }) });
  }
  function Owner() {
    const [open2, setOpen] = (0, import_react8.useState)(false);
    const [code, setCode] = (0, import_react8.useState)("");
    const [unlocked, setUnlocked] = (0, import_react8.useState)(false);
    const [error, setError] = (0, import_react8.useState)("");
    const [draft, setDraft] = (0, import_react8.useState)({ title: "", tag: "", width: "", height: "", format: "", made: "", what: "", note: "" });
    const [settings, setSettings] = (0, import_react8.useState)(() => loadSettings());
    const update = (next) => {
      setSettings(next);
      saveSettings(next);
      window.dispatchEvent(new Event(SETTINGS_EVENT));
    };
    const fields = [
      ["title", "Title", "Lantern"],
      ["tag", "Category", "Fashion"],
      ["width", "Width in pixels", "1080"],
      ["height", "Height in pixels", "1350"],
      ["format", "Format", "Post, 4:5"],
      ["made", "Made from", "Studio photo, lantern light"],
      ["what", "What it is", "Leave blank and it gets written for you"],
      ["note", "Anything to flag", "Leave blank if nothing"]
    ];
    const entry2 = JSON.stringify({
      poster: {
        title: draft.title || "Untitled",
        tag: draft.tag || "",
        what: draft.what || "",
        width: Number(draft.width) || null,
        height: Number(draft.height) || null,
        format: draft.format || "",
        made: draft.made || "",
        note: draft.note || ""
      }
    }, null, 2);
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "pg-owner", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "pg-owner-open", onClick: () => setOpen((value) => !value), children: "Owner" }),
      open2 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "pg-owner-panel", children: !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-field-label", children: "Code" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { value: code, onChange: (event) => setCode(event.target.value), placeholder: "Your code" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "pg-chip is-on", onClick: async () => {
          if (Date.now() < OWNER_TRIES.until) {
            setError("Too many tries. Wait a minute.");
            return;
          }
          let digest = "";
          try {
            const bytes = new TextEncoder().encode(code.trim().toUpperCase());
            const buffer = await crypto.subtle.digest("SHA-256", bytes);
            digest = Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
          } catch {
            digest = "";
          }
          if (digest === OWNER_HASH) {
            setUnlocked(true);
            setError("");
            OWNER_TRIES.count = 0;
            return;
          }
          OWNER_TRIES.count += 1;
          if (OWNER_TRIES.count >= 5) {
            OWNER_TRIES.until = Date.now() + 6e4;
            OWNER_TRIES.count = 0;
            setError("Too many tries. Wait a minute.");
          } else setError("That code does not open it.");
        }, children: "Unlock" }),
        error && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-owner-error", children: error })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-owner-note", children: "Fill this in for a new poster, then send me the block below. I add it to the wall." }),
        fields.map(([key, label, hint]) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-field-label", children: label }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("input", { value: draft[key], placeholder: hint, onChange: (event) => setDraft({ ...draft, [key]: event.target.value }) })
        ] }, key)),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("pre", { className: "pg-owner-code", children: entry2 }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(OwnerTools, { lang: "en" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-owner-note", children: "Prices, in Egyptian pounds. These show in the enquiry and change on the page at once." }),
        PACKAGES.map((pack) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-field-label", children: pack.label.en }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "input",
            {
              type: "number",
              inputMode: "numeric",
              value: String(settings.prices[pack.id] ?? pack.from),
              onChange: (event) => update({ ...settings, prices: { ...settings.prices, [pack.id]: Number(event.target.value) || 0 } })
            }
          )
        ] }, pack.id)),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-owner-note", children: "Dollar prices for international clients. Leave one blank and it reads as price on request." }),
        PACKAGES.map((pack) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "pg-field-label", children: [
            pack.label.en,
            " \u2014 USD"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "input",
            {
              type: "number",
              inputMode: "numeric",
              value: String(settings.usd?.[pack.id] ?? ""),
              placeholder: "Blank = on request",
              onChange: (event) => update({ ...settings, usd: { ...settings.usd, [pack.id]: Number(event.target.value) || 0 } })
            }
          )
        ] }, `usd-${pack.id}`)),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-owner-note", children: "Wallet numbers. Leave one blank and it reads as not set." }),
        [["orange", "Orange Cash"], ["vodafone", "Vodafone Cash"], ["etisalat", "Etisalat Cash"]].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "pg-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "pg-field-label", children: label }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "input",
            {
              inputMode: "numeric",
              value: settings.wallets[id] ?? "",
              onChange: (event) => update({ ...settings, wallets: { ...settings.wallets, [id]: event.target.value.trim() } })
            }
          )
        ] }, id)),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "pg-owner-note", children: "The six clips in About and the three photos live in the project files; changing one is a single file swap." })
      ] }) })
    ] });
  }

  // src/main.tsx
  var import_jsx_runtime9 = __toESM(require_jsx_runtime());
  (0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime9.jsx)(FileRouter, { children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(App, {}) }));
})();
/*! Bundled license information:

scheduler/cjs/scheduler.production.js:
  (**
   * @license React
   * scheduler.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.js:
  (**
   * @license React
   * react-dom.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom-client.production.js:
  (**
   * @license React
   * react-dom-client.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
