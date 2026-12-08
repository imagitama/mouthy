import { combineReducers } from "redux";
import { History } from "history";
import app, { AppState } from "./app";

export interface RootState {
  app: AppState;
}

const createRootReducer = (history: History) =>
  combineReducers({
    app,
  });

export default createRootReducer;
