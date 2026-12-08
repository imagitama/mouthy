import { AnyAction, Dispatch } from 'redux'

export interface AppState {}

const initialState: AppState = {}

// const OPEN_MENU = "app/OPEN_MENU";

export default (
  state: AppState = initialState,
  action: AnyAction
): AppState => {
  switch (action.type) {
    // case OPEN_MENU:
    //   return {
    //     ...state,
    //     isMenuOpen: true,
    //   };

    default:
      return state
  }
}

// export const openMenu = () => (dispatch: Dispatch) => {
//   dispatch({
//     type: OPEN_MENU,
//   });
// };
