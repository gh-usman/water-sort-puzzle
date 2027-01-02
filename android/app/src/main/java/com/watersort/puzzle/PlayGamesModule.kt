package com.watersort.puzzle

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.google.android.gms.games.AuthenticationResult
import com.google.android.gms.games.GamesSignInClient
import com.google.android.gms.games.PlayGames
import com.google.android.gms.tasks.Task
import com.watersort.puzzle.specs.NativePlayGamesSpec

/** Play Games Services sign-in for JS. Both calls resolve to "is the player signed in". */
class PlayGamesModule(context: ReactApplicationContext) : NativePlayGamesSpec(context) {

  override fun getName(): String = NAME

  override fun isAuthenticated(promise: Promise) = authenticate(promise) { it.isAuthenticated }

  override fun signIn(promise: Promise) = authenticate(promise) { it.signIn() }

  private fun authenticate(promise: Promise, request: (GamesSignInClient) -> Task<AuthenticationResult>) {
    val activity = reactApplicationContext.currentActivity
    if (activity == null) {
      promise.reject("no_activity", "The game is not on screen")
      return
    }
    request(PlayGames.getGamesSignInClient(activity)).addOnCompleteListener { task ->
      if (task.isSuccessful) {
        promise.resolve(task.result.isAuthenticated)
      } else {
        promise.reject("play_games", task.exception)
      }
    }
  }

  companion object {
    const val NAME = "PlayGames"
  }
}
