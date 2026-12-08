package com.ticketmasterignite

import android.content.Context
import com.ticketmasterignite.retail.PrePurchaseNavigationListener
import io.mockk.mockk
import org.junit.Assert.assertEquals
import org.junit.Test

class PrePurchaseNavigationListenerTest {

  private var closeCount = 0
  private val listener = PrePurchaseNavigationListener(
    context = mockk<Context>(relaxed = true),
    apiKey = "apiKey",
  ) { closeCount++ }

  @Test
  fun `onPrePurchaseBackPressed closes the screen`() {
    listener.onPrePurchaseBackPressed()

    assertEquals(1, closeCount)
  }

  @Test
  fun `onPrePurchaseClosed closes the screen`() {
    listener.onPrePurchaseClosed()

    assertEquals(1, closeCount)
  }
}
