package com.ticketmasterignite

import Config
import Region
import com.ticketmaster.authenticationsdk.TMXDeploymentRegion
import com.ticketmaster.tickets.ticketssdk.TicketsSDKSingleton
import io.mockk.every
import io.mockk.mockkObject
import io.mockk.unmockkAll
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test

class RegionTest {

  @Before
  fun setUp() {
    mockkObject(Config)
  }

  @After
  fun tearDown() {
    unmockkAll()
  }

  @Test
  fun `getRegion with UK config`() {
    every { Config.get("region") } returns "UK"

    val result = Region.getRegion()

    assertEquals(TMXDeploymentRegion.UK, result)
  }

  @Test
  fun `getRegion with US config`() {
    every { Config.get("region") } returns "US"

    val result = Region.getRegion()

    assertEquals(TMXDeploymentRegion.US, result)
  }

  @Test
  fun `getRegion with invalid config defaults to US`() {
    every { Config.get("region") } returns "INVALID"

    val result = Region.getRegion()

    assertEquals(TMXDeploymentRegion.US, result)
  }

  @Test
  fun `getRegion with empty string defaults to US`() {
    every { Config.get("region") } returns ""

    val result = Region.getRegion()

    assertEquals(TMXDeploymentRegion.US, result)
  }

  @Test
  fun `getRegion with missing config defaults to US`() {
    val result = Region.getRegion()

    assertEquals(TMXDeploymentRegion.US, result)
  }

  @Test
  fun `getTicketsSDKRegion with UK config`() {
    every { Config.get("region") } returns "UK"

    val result = Region.getTicketsSDKRegion()

    assertEquals(TicketsSDKSingleton.HostEnvironment.UK, result)
  }

  @Test
  fun `getTicketsSDKRegion with US config`() {
    every { Config.get("region") } returns "US"

    val result = Region.getTicketsSDKRegion()

    assertEquals(TicketsSDKSingleton.HostEnvironment.US, result)
  }

  @Test
  fun `getTicketsSDKRegion with invalid config defaults to US`() {
    every { Config.get("region") } returns "INVALID"

    val result = Region.getTicketsSDKRegion()

    assertEquals(TicketsSDKSingleton.HostEnvironment.US, result)
  }

  @Test
  fun `getTicketsSDKRegion with empty string defaults to US`() {
    every { Config.get("region") } returns ""

    val result = Region.getTicketsSDKRegion()

    assertEquals(TicketsSDKSingleton.HostEnvironment.US, result)
  }

  @Test
  fun `getTicketsSDKRegion with missing config defaults to US`() {
    val result = Region.getTicketsSDKRegion()

    assertEquals(TicketsSDKSingleton.HostEnvironment.US, result)
  }
}
