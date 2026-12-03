package com.appliancexray.config;

import com.appliancexray.entity.ApplianceModel;
import com.appliancexray.entity.ComponentEntity;

public class WashingMachineSeed {

    public static void seedHierarchy(SeedHelper h, ApplianceModel model) {
        // Level 0: Root Appliance
        ComponentEntity root = h.createComponent(
                model, null, "wm_root", "wm_root",
                "Front-Load Washing Machine Assembly", 0, 1, true,
                "Cleans laundry automatically by tumbling clothes through detergent-treated water and spinning out moisture at high speed.",
                "An electronic control board coordinates water intake, drum rotation via a brushless direct-drive motor, and wastewater removal via an electric drain pump.",
                "Electro-galvanized steel cabinet, stainless steel inner drum, polypropylene tub, cast aluminum & copper motor",
                "Unbalanced heavy loads, hard-water limescale buildup, power surges, blocked drain traps.",
                "Excessive cabinet vibration, error codes on display, failure to spin or drain, water pooling underneath.",
                "Level all four feet, clean the drain pump filter monthly, leave the door slightly ajar after washes to prevent mold, and run a tub-clean cycle every 30 washes.",
                new double[]{0.0, 0.0, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        // ====================================================================
        // 1. OUTER BODY ASSEMBLY
        // ====================================================================
        ComponentEntity outerBody = h.createComponent(
                model, root, "wm_outer_body", "wm_outer_body",
                "Outer Body", 1, 1, true,
                "Encloses, supports, and protects all internal mechanical, hydraulic, and electronic sub-assemblies.",
                "Stamped steel panels bolt together into a rigid box frame that anchors the suspension springs above and shock dampers below while shielding users from moving parts.",
                "Powder-coated electro-galvanized sheet steel, ABS polymer trim, tempered borosilicate glass",
                "Moisture corrosion near floor base, door hinge sag from leaning on open door, transit bolt misuse.",
                "Rattling sheet-metal noise during spin, rust spots near base, door not latching smoothly.",
                "Wipe exterior dry, avoid placing heavy loads on an open door, and verify leveling feet locknuts stay tight.",
                new double[]{-0.68, 0.08, 0.0},
                new double[]{-0.82, 0.05, 0.15}
        );

        ComponentEntity cabinetFrame = h.createComponent(
                model, outerBody, "wm_cabinet_frame", "wm_cabinet_frame",
                "Steel Cabinet Shell", 2, 1, false,
                "Forms the primary load-bearing U-frame walls and floor pan of the washing machine.",
                "Embossed side ribs stiffen thin sheet steel to resist harmonic vibration when the inner drum accelerates past critical resonance speeds.",
                "0.8 mm powder-coated galvanized steel (educational typical value)",
                "Floor dampness causing bottom-edge rust, denting during transport.",
                "Creaking or buzzing panel resonance during high-RPM spin.",
                "Keep laundry-room floor dry and inspect anti-vibration rubber foot pads annually.",
                new double[]{-0.22, 0.0, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity topWorktop = h.createComponent(
                model, outerBody, "wm_top_worktop", "wm_top_worktop",
                "Top Cover Panel", 2, 2, false,
                "Seals the top of the appliance and provides a flat protective cover above the control electronics and upper counterweight.",
                "Slides onto rear retaining clips and locks at the front flange with two rear mounting screws for quick technician access.",
                "Melamine-laminated particle board or ABS-capped sheet steel",
                "Standing water spills seeping into edges, overloading top surface.",
                "Swollen panel edges or rattling cover clips.",
                "Wipe detergent spills immediately and avoid stacking unsupported heavy appliances directly on top without a stacking kit.",
                new double[]{0.0, 0.28, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity frontPanel = h.createComponent(
                model, outerBody, "wm_front_panel", "wm_front_panel",
                "Front Bulkhead & Porthole Door", 2, 3, true,
                "Provides front loading access while sealing water inside the wash tub through the hinged glass door.",
                "A heavy die-cast hinge supports the circular door frame; closing the latch engages an electromechanical door interlock switch before water fills.",
                "Painted steel front apron, ABS door bezel, tempered glass",
                "Slamming the door, foreign objects pinched against the glass rim, worn hinge bushings.",
                "Door drops slightly when opened, fails to click shut, or leaks slow drips at 6 o'clock position.",
                "Clean hair and lint from the inner glass bevel every week so it seals cleanly against the rubber boot.",
                new double[]{0.0, 0.0, 0.34},
                new double[]{0.0, 0.0, 0.45}
        );

        ComponentEntity portholeFrame = h.createComponent(
                model, frontPanel, "wm_porthole_frame", "wm_porthole_frame",
                "Door Outer Ring & Hinge", 3, 1, false,
                "Clamps the glass bowl and carries the metal hinge pin and safety striker hook.",
                "Two concentric polymer rings sandwich the glass flange and transfer weight into the cabinet bulkhead via a twin-pin alloy hinge.",
                "Glass-fiber reinforced ABS & die-cast zinc-aluminum hinge",
                "Pushing down on the open door or forcing the handle while the safety lock is still engaged.",
                "Cracked plastic bezel, loose door play, striker hook misalignment.",
                "Wait 1-2 minutes after cycle completion if a thermal door lock is used rather than pulling forcefully.",
                new double[]{0.0, 0.0, 0.18},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity portholeGlass = h.createComponent(
                model, frontPanel, "wm_porthole_glass", "wm_porthole_glass",
                "Tempered Glass Bowl", 3, 2, false,
                "Seals the wash opening and pushes laundry inward away from the rubber door boot during tumbling.",
                "Its deep inward-curved profile redirects tumbling clothes back into the rotating stainless basket so zippers do not chew the rubber seal.",
                "Heat-tempered borosilicate glass",
                "Impact from metal buckles or zippers trapped during door closure, thermal shock.",
                "Scratches, chips, or water weeping along bottom seal line.",
                "Close zippers and turn metal-buttoned garments inside out before washing.",
                new double[]{0.0, 0.0, -0.14},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity detergentDrawer = h.createComponent(
                model, outerBody, "wm_detergent_drawer", "wm_detergent_drawer",
                "Detergent Dispenser Drawer", 2, 4, false,
                "Holds pre-wash detergent, main wash detergent, and fabric softener until flushed into the tub at the right cycle stage.",
                "Overhead water nozzles spray specific compartments; fabric softener drains automatically via a capillary siphon tube during the final rinse.",
                "Polypropylene (PP) molded tray",
                "Caked powder detergent and congealed softener clogging the siphon tube.",
                "Softener remains standing in compartment after wash; black mildew buildup.",
                "Press the release tab monthly, remove the drawer, and rinse compartments and siphon cap in warm water.",
                new double[]{-0.14, 0.14, 0.28},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity rearServicePlate = h.createComponent(
                model, outerBody, "wm_rear_service_plate", "wm_rear_service_plate",
                "Rear Service Access Plate", 2, 5, false,
                "Covers the rear opening used by technicians to service the direct-drive motor assembly.",
                "Unbolting this stamped oval cover exposes the rotor bolt, stator harness, and tub bearing hub without dismantling the entire cabinet.",
                "Galvanized stamped steel",
                "Loose mounting screws after servicing.",
                "Metallic buzz from back of washer during spin.",
                "Ensure rubber edge grommets and all perimeter screws are snug after rear inspection.",
                new double[]{0.0, 0.0, -0.30},
                new double[]{0.0, 0.0, 0.0}
        );

        // ====================================================================
        // 2. DRUM ASSEMBLY
        // ====================================================================
        ComponentEntity drumAssembly = h.createComponent(
                model, root, "wm_drum_assembly", "wm_drum_assembly",
                "Drum Assembly", 1, 2, true,
                "Holds wash water in a stationary outer tub while rotating laundry inside a perforated stainless-steel inner basket.",
                "Suspended by top coil springs and bottom friction dampers so spinning mass can oscillate freely without shaking the outer steel cabinet.",
                "304 stainless steel basket, glass-filled polypropylene tub, cast aluminum spider, concrete counterweights",
                "Overloading wet laundry, detergent residue corroding the rear aluminum spider arm, worn shock dampers.",
                "Loud rumbling or banging during spin, inner drum sagging relative to rubber boot.",
                "Fill drum to ~75-80% capacity (leave a hand's width at the top) and run periodic hot maintenance washes.",
                new double[]{0.0, 0.06, 0.18},
                new double[]{-0.85, 0.08, 0.22}
        );

        ComponentEntity outerTub = h.createComponent(
                model, drumAssembly, "wm_outer_tub", "wm_outer_tub",
                "Outer Watertight Tub", 2, 1, false,
                "Retains wash water around the spinning basket and houses the rear bearing boss for the motor shaft.",
                "Two injection-molded polymer halves bolt or weld around a perimeter gasket, channeling drained water down to the bottom sump port.",
                "30% glass-fiber reinforced polypropylene",
                "Foreign objects (bra wires, coins) puncturing the sump wall or bearing seal failure.",
                "Water leaking directly beneath center of machine.",
                "Empty all garment pockets before loading laundry.",
                new double[]{0.0, 0.16, -0.10},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity innerBasket = h.createComponent(
                model, drumAssembly, "wm_inner_basket", "wm_inner_basket",
                "Perforated Stainless Spin Basket", 2, 2, true,
                "Tumbles clothes during wash/rinse and centrifugally extracts water through hundreds of smooth perforations during spin.",
                "Driven directly from behind via the tri-arm spider hub; internal lifter paddles carry wet garments upward before dropping them back through suds.",
                "Austenitic stainless steel (304/430 grade) with die-cast alloy rear spider",
                "Galvanic/biofilm corrosion of the rear tri-arm spider from years of cold-only liquid detergent use.",
                "Inner basket wobbles off-center when rotated by hand or scrapes the outer tub.",
                "Use the recommended detergent dose and run a 60°C/hot tub-clean cycle monthly to dissolve biofilm.",
                new double[]{0.0, 0.0, 0.24},
                new double[]{0.0, 0.0, 0.36}
        );

        ComponentEntity drumLifters = h.createComponent(
                model, innerBasket, "wm_drum_lifters", "wm_drum_lifters",
                "Agitation Lifter Paddles", 3, 1, false,
                "Three triangular baffles inside the stainless drum that lift and cascade laundry through wash water.",
                "As the drum turns slowly (~45-55 RPM), paddles scoop wet fabric to the top of the arc and drop it, creating mechanical wash action without a central agitator.",
                "Impact-resistant polypropylene",
                "Heavy shoes or belt buckles snapping retaining tabs.",
                "Loose plastic baffle sliding or rattling inside the drum.",
                "Wash heavy footwear in cushioned mesh bags on low spin.",
                new double[]{0.0, 0.18, 0.14},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity spiderArm = h.createComponent(
                model, innerBasket, "wm_spider_arm", "wm_spider_arm",
                "Rear Tri-Arm Drum Spider", 3, 2, false,
                "Structural three-spoke hub bolted to the back of the stainless basket that transmits torque from the motor shaft.",
                "Distributes high rotational forces across three 120-degree arms so thin stainless drum walls do not twist during 1200+ RPM spin.",
                "Die-cast aluminum alloy with pressed stainless steel shaft bushing",
                "Undissolved detergent sludge and trapped lint causing pitting corrosion until an arm cracks.",
                "Loud thumping once per drum revolution and visible wobble at the drum rim.",
                "Avoid chronic overdosing of thick liquid detergents and fabric softeners.",
                new double[]{0.0, 0.0, -0.24},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity doorBellow = h.createComponent(
                model, drumAssembly, "wm_door_bellow_seal", "wm_door_bellow_seal",
                "Flexible Rubber Door Boot Seal", 2, 3, false,
                "Forms a flexible watertight bellows between the moving wash tub and the stationary front cabinet opening.",
                "Corrugated folds flex freely as the suspended tub bounces during spin while keeping water sealed inside.",
                "EPDM synthetic elastomer with spring retention clamps",
                "Trapped moisture growing mold, sharp zippers tearing the lip, blocked weep holes at the bottom fold.",
                "Musty odor, black spots in rubber folds, or water trickling down the front panel.",
                "Wipe the bottom rubber fold dry after washing and keep the tiny drain holes at the bottom clear of lint.",
                new double[]{0.0, 0.0, 0.42},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity counterweights = h.createComponent(
                model, drumAssembly, "wm_counterweights", "wm_counterweights",
                "Concrete Balance Counterweights", 2, 4, false,
                "Adds dense inertia to the outer tub to keep oscillation amplitude small when wet clothes clump on one side.",
                "By increasing total suspended mass (F = m*a), heavy blocks drastically reduce how far an off-balance load can throw the tub.",
                "High-density cast concrete or iron-ore composite encased in polymer",
                "Loose mounting bolts or cracked block after dropping the machine.",
                "Violent knocking sound during spin ramp-up.",
                "Never move the washer long distances over stairs without installing transit bolts.",
                new double[]{0.0, 0.30, 0.08},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity dampers = h.createComponent(
                model, drumAssembly, "wm_suspension_dampers", "wm_suspension_dampers",
                "Telescopic Shock Dampers", 2, 5, false,
                "Absorbs kinetic energy from tub movement so the spinning drum settles smoothly.",
                "Friction pads inside telescopic cylinders slide against polished steel rods, converting mechanical bounce into harmless heat.",
                "Stamped steel barrel, chrome piston rod, high-friction polymer damping collar",
                "Friction pads wearing smooth after thousands of spin cycles.",
                "Tub bounces excessively up and down even with small balanced loads; machine 'walks' across floor.",
                "Avoid chronically washing single heavy items (like one soaked rug) without counter-balancing towels.",
                new double[]{0.0, -0.28, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        // ====================================================================
        // 3. MOTOR ASSEMBLY (Deep Recursive Hierarchy: Rotor -> Shaft/Magnets, Stator -> Windings/Core, Bearings -> Races/Balls)
        // ====================================================================
        ComponentEntity motorAssembly = h.createComponent(
                model, root, "wm_motor_assembly", "wm_motor_assembly",
                "Motor Assembly", 1, 3, true,
                "Directly rotates the wash drum in both directions at variable speeds without belts or pulleys.",
                "An inverter control board feeds variable-frequency 3-phase current into stationary copper stator coils, creating a rotating magnetic field that pulls the permanent-magnet outer rotor coupled directly to the drum shaft.",
                "Laminated silicon steel, enameled copper wire, sintered ferrite/neodymium magnets, hardened bearing steel",
                "Rear tub water seal leak rusting the bearings, Hall position sensor failure, thermal overload.",
                "Drum refuses to turn, jerky twitching motion with motor error code, or jet-engine roaring sound on spin.",
                "Do not exceed rated dry laundry weight and address any faint bearing rumble early before water reaches the stator.",
                new double[]{0.0, 0.0, -0.58},
                new double[]{0.85, 0.08, 0.22}
        );

        ComponentEntity motorHousing = h.createComponent(
                model, motorAssembly, "wm_motor_housing", "wm_motor_housing",
                "Motor Housing", 2, 1, false,
                "Centers the stator and bearing cartridge cleanly on the rear hub of the outer wash tub.",
                "Precision-machined mounting bosses align the air gap between stator teeth and spinning rotor magnets within ~1 mm.",
                "Die-cast aluminum alloy with cooling ribs",
                "Cracked mounting ears from severe out-of-balance impacts or corroded bolts.",
                "Scraping noise from rotor magnets rubbing stator poles.",
                "Check mounting bolt torque if servicing rear tub components.",
                new double[]{0.0, 0.26, 0.10},
                new double[]{0.0, 0.0, 0.0}
        );

        // 3A. ROTOR -> Shaft, Magnets, Rotor Hub
        ComponentEntity rotor = h.createComponent(
                model, motorAssembly, "wm_rotor", "wm_rotor",
                "Rotor", 2, 2, true,
                "Rotating outer magnetic drum that converts electromagnetic force into mechanical shaft torque.",
                "Permanent magnets arranged around the inner rim of the cup lock onto the stator's rotating magnetic field, turning the splined central shaft and wash basket.",
                "Stamped deep-drawn steel cup, permanent magnets, induction-hardened alloy steel shaft",
                "Cracked magnet segments, stripped center hub splines from loose center bolt, rust swelling.",
                "Loud clicking/scraping behind machine or motor spins briefly without turning basket.",
                "Keep rear service area dry and ensure central rotor retaining bolt has threadlocker when reassembled.",
                new double[]{0.0, 0.0, -0.34},
                new double[]{0.0, 0.0, -0.38}
        );

        ComponentEntity shaft = h.createComponent(
                model, rotor, "wm_rotor_shaft", "wm_rotor_shaft",
                "Shaft", 3, 1, false,
                "Transmits torque from the external rotor directly through the twin bearings into the inner drum spider.",
                "Precision-ground bearing journals support radial laundry weight while machined rear splines lock rotationally into the rotor hub.",
                "Induction-hardened 4140/420 stainless alloy steel",
                "Lip-seal wear scoring the polished seal surface or spline fretting from loose rotor bolt.",
                "Play/looseness when lifting the front rim of the inner drum; rusty grease streaks on rear tub.",
                "Inspect shaft seal lip surface whenever replacing tub bearings.",
                new double[]{0.0, 0.0, 0.24},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity magnets = h.createComponent(
                model, rotor, "wm_rotor_magnets", "wm_rotor_magnets",
                "Magnets", 3, 2, false,
                "Ring of alternating North/South permanent magnets bonded inside the rotor rim.",
                "Provides a constant magnetic field without brushes or slip rings; alternating poles interact with energized stator coils to produce smooth high torque even at 40 RPM.",
                "Sintered strontium ferrite or bonded neodymium-iron-boron (NdFeB) segments",
                "Physical impact dropping the rotor during repair, adhesive debonding from extreme overheating.",
                "Chipped magnet debris sticking to stator teeth and jamming rotation.",
                "Handle removed rotor carefully—strong magnets can pinch fingers or crack if snapped against steel tools.",
                new double[]{0.0, 0.20, -0.04},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity rotorHub = h.createComponent(
                model, rotor, "wm_rotor_hub", "wm_rotor_hub",
                "Stamped Rotor Cup & Spline Boss", 3, 3, false,
                "Carries the permanent magnet ring and acts as a magnetic return flux ring and cooling fan.",
                "Stamped ventilation slots pull cooling air across the stator coils as the cup spins.",
                "Deep-drawn carbon steel with glass-filled nylon overmolded spline hub",
                "Stripped central spline teeth if run with a loose center bolt.",
                "Motor hums/turns at rear while inner wash basket stays still.",
                "Verify spline teeth are clean and undamaged during servicing.",
                new double[]{0.0, -0.16, -0.20},
                new double[]{0.0, 0.0, 0.0}
        );

        // 3B. STATOR -> Copper Windings, Core, Hall Sensor
        ComponentEntity stator = h.createComponent(
                model, motorAssembly, "wm_stator", "wm_stator",
                "Stator", 2, 3, true,
                "Stationary multi-pole electromagnetic ring bolted to the motor housing.",
                "Receives 3-phase pulse-width-modulated (PWM) current from the inverter board, energizing coil groups sequentially to pull the rotor magnets around.",
                "Insulated silicon-steel laminations, enameled copper wire, PBT bobbin insulator",
                "Winding insulation breakdown from moisture/overheating, failed Hall rotor position sensor.",
                "Motor twitches back and forth then stops with rotor-lock error; burnt varnish smell.",
                "Test phase-to-phase coil resistance (~5-15 ohms typical educational range) balanced across all 3 phases.",
                new double[]{0.0, 0.0, -0.02},
                new double[]{0.0, -0.28, -0.10}
        );

        ComponentEntity copperWindings = h.createComponent(
                model, stator, "wm_stator_windings", "wm_stator_windings",
                "Copper Windings", 3, 1, false,
                "Concentrated coils of insulated copper wire wound around each stator tooth to generate magnetic poles.",
                "Electric current flowing through each coil turns its iron tooth into a strong electromagnet whose polarity flips smoothly under inverter control.",
                "Class-H polyamide-imide enameled electrolytic copper wire",
                "Turn-to-turn short circuits caused by overheating or water leaks from a failed tub seal.",
                "Tripped breaker, blown inverter IPM on control board, unequal resistance between motor pins.",
                "Keep airflow vents clear and fix any tub seal drips immediately.",
                new double[]{0.0, 0.18, -0.12},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity statorCore = h.createComponent(
                model, stator, "wm_stator_core", "wm_stator_core",
                "Core", 3, 2, false,
                "Stacked thin iron rings with radial teeth that concentrate magnetic flux across the air gap into the rotor magnets.",
                "Built from dozens of thin insulated laminations rather than solid iron so swirling eddy currents cannot waste energy as heat.",
                "Cold-rolled electrical silicon steel laminations with PBT polymer end-insulators",
                "Surface rust swelling if exposed to leaking wash water.",
                "Rust dust inside rotor cup and rubbing noise.",
                "Wipe dry and inspect air-gap surfaces if exposed during maintenance.",
                new double[]{0.0, -0.12, 0.12},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity hallSensor = h.createComponent(
                model, stator, "wm_hall_sensor", "wm_hall_sensor",
                "Hall-Effect Position Sensor", 3, 3, false,
                "Detects exact rotor magnet angle and rotation speed so the control board fires the right coils at the right instant.",
                "Solid-state magnetic sensors output digital pulses each time a rotor magnet pole passes by.",
                "Potted epoxy housing with Hall IC PCB",
                "Moisture ingress in connector pins or fractured solder joints from vibration.",
                "Motor shudders slightly at startup and displays LE / tacho / rotor position error.",
                "Ensure connector latch clicks firmly and pins remain clean and corrosion-free.",
                new double[]{0.20, 0.16, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        // 3C. BEARINGS -> Outer Race, Rolling Balls, Inner Race
        ComponentEntity bearings = h.createComponent(
                model, motorAssembly, "wm_motor_bearings", "wm_motor_bearings",
                "Bearings", 2, 4, true,
                "Supports the cantilevered weight of the stainless drum and wet laundry while letting the drive shaft spin with near-zero friction.",
                "Hardened chrome-steel balls roll smoothly between precision-ground inner and outer rings packed with high-temperature grease.",
                "SAE 52100 bearing chrome steel with NBR rubber grease seals",
                "Detergent water leaking past the rubber shaft seal washes out grease and pits the steel races.",
                "Deep rumbling roar during high-speed spin that gets louder with drum speed; noticeable up/down drum play.",
                "Avoid chronic overloading that deflects the shaft lip seal.",
                new double[]{0.0, 0.0, 0.26},
                new double[]{0.0, 0.28, 0.18}
        );

        ComponentEntity bearingOuterRace = h.createComponent(
                model, bearings, "wm_bearing_outer_race", "wm_bearing_outer_race",
                "Outer Bearing Race", 3, 1, false,
                "Stationary hardened outer ring press-fit into the motor/tub bearing housing.",
                "Provides a mirror-smooth circular groove supporting the rolling steel balls from the outside.",
                "Through-hardened 52100 chrome steel",
                "Brinelling (dents) or spalling corrosion from water contamination.",
                "Rough, gritty sensation when turning the empty drum slowly by hand.",
                "Always press new bearings in by the outer face—never hammer on the inner ring.",
                new double[]{0.0, 0.14, 0.10},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity bearingBalls = h.createComponent(
                model, bearings, "wm_bearing_balls", "wm_bearing_balls",
                "Steel Ball & Cage Assembly", 3, 2, false,
                "Precision steel spheres held evenly spaced by a retainer cage to replace sliding friction with rolling contact.",
                "Distributes radial load across multiple rolling contact points lubricated by lithium-complex grease.",
                "Grade-10 hardened chrome steel spheres in stamped steel retainer",
                "Loss of grease lubrication causing metal-on-metal wear and cage fracture.",
                "Squealing, grinding, or seized drum rotation.",
                "Sealed cartridge bearings are replaced as a complete unit together with the water lip seal.",
                new double[]{0.0, 0.0, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity bearingInnerRace = h.createComponent(
                model, bearings, "wm_bearing_inner_race", "wm_bearing_inner_race",
                "Inner Bearing Race", 3, 3, false,
                "Rotating inner ring fitted snugly onto the drive shaft.",
                "Rotates one-to-one with the drum shaft while transferring load outward into the rolling balls.",
                "Through-hardened 52100 chrome steel",
                "Fretting corrosion seizing the race onto a rusted shaft.",
                "Squeaking under load and axial shaft play.",
                "Apply light anti-seize film to shaft journal during bearing replacement.",
                new double[]{0.0, -0.14, -0.10},
                new double[]{0.0, 0.0, 0.0}
        );

        // ====================================================================
        // 4. WATER PUMP ASSEMBLY
        // ====================================================================
        ComponentEntity waterPump = h.createComponent(
                model, root, "wm_water_pump", "wm_water_pump",
                "Water Pump", 1, 4, true,
                "Pumps dirty wash and rinse water out of the tub sump and up through the drain standpipe.",
                "A compact synchronous or BLDC motor spins a vaned impeller inside a spiral volute chamber after passing water through a removable coin/lint trap.",
                "Glass-filled polypropylene housing, thermoplastic impeller, ferrite rotor & copper stator",
                "Coins, hairpins, buttons, or sock lint jamming the impeller blades.",
                "Washer stops mid-cycle full of water (drain timeout error), loud buzzing or rattling at bottom corner.",
                "Unscrew and clean the front drain pump lint trap every 4-6 weeks (place a shallow tray underneath first).",
                new double[]{0.56, -0.14, 0.30},
                new double[]{0.78, -0.08, 0.34}
        );

        ComponentEntity pumpVolute = h.createComponent(
                model, waterPump, "wm_pump_volute", "wm_pump_volute",
                "Pump Volute & Lint Trap Chamber", 2, 1, false,
                "Catches coins and buttons before they hit the impeller and converts spinning water velocity into discharge pressure.",
                "Sump water enters axially through the removable strainer basket and exits tangentially up the drain hose port.",
                "Chemical-resistant polypropylene with EPDM O-ring",
                "Cross-threaded filter cap or debris lodged under the O-ring.",
                "Slow drain speed or water puddle under front-right corner.",
                "Lubricate the filter cap O-ring lightly with silicone grease if stiff.",
                new double[]{0.0, 0.0, 0.18},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity pumpImpeller = h.createComponent(
                model, waterPump, "wm_pump_impeller", "wm_pump_impeller",
                "Vaned Polymer Impeller", 2, 2, false,
                "Spinning paddle wheel that flings water outward by centrifugal force.",
                "Coupled to a sealed permanent-magnet rotor running inside a wet rotor sleeve.",
                "POM (acetal) or glass-reinforced nylon",
                "Broken blades from coins/screws or worn shaft bushing allowing rotor wobble.",
                "Pump hums audibly or rattles like marbles without moving water.",
                "Check all pockets for screws, coins, and bobby pins before washing.",
                new double[]{0.0, 0.14, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity pumpMotor = h.createComponent(
                model, waterPump, "wm_pump_motor", "wm_pump_motor",
                "Synchronous Magnetic Drain Motor", 2, 3, false,
                "Drives the pump impeller without dynamic shaft seals that could leak onto live wires.",
                "An external U-shaped copper coil magnetizes steel pole shoes outside a sealed plastic sleeve, spinning the wet magnet rotor inside.",
                "Enameled copper coil, laminated silicon steel, thermal protector",
                "Overheating burnout from prolonged blockage or worn wet rotor sleeve.",
                "Open circuit on multimeter test; burnt plastic odor near bottom sump.",
                "Keep lint filter clean so pump never runs stalled.",
                new double[]{0.0, 0.0, -0.18},
                new double[]{0.0, 0.0, 0.0}
        );

        // ====================================================================
        // 5. CONTROL BOARD ASSEMBLY
        // ====================================================================
        ComponentEntity controlBoard = h.createComponent(
                model, root, "wm_control_board", "wm_control_board",
                "Control Board", 1, 5, true,
                "Acts as the brain and motor inverter of the washing machine, managing water levels, wash timing, spin profiles, and safety interlocks.",
                "A microcontroller reads water-level, temperature, door-lock, and Hall rotor sensors while switching an Intelligent Power Module (IPM) to drive the brushless motor and relays for valves/pump.",
                "FR-4 fiberglass PCB with polyurethane potting resin, extruded aluminum heatsink, electrolytic capacitors",
                "Grid voltage spikes, moisture condensation, dried electrolytic capacitors, shorted motor winding damaging IPM.",
                "Dead display, erratic cycle resets, or motor refusal to spin despite healthy stator coils.",
                "Plug appliance into a properly grounded outlet (ideally surge-protected) and keep laundry area ventilated.",
                new double[]{0.56, 0.28, 0.24},
                new double[]{0.78, 0.24, 0.28}
        );

        ComponentEntity mainPcb = h.createComponent(
                model, controlBoard, "wm_main_pcb", "wm_main_pcb",
                "Potted Main Inverter PCB", 2, 1, false,
                "Houses the microcontroller, power relays, switching power supply, and motor drive circuitry.",
                "Sealed in clear moisture-proof potting gel inside an ABS tray to survive humid laundry environments.",
                "FR-4 copper-clad fiberglass laminate with silicone/urethane potting",
                "Power-line surges blowing the switching IC or relay contact arcing.",
                "Machine will not power on or continuously runs drain pump.",
                "Never spray liquid cleaners directly onto the control fascia.",
                new double[]{0.0, 0.0, 0.0},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity heatsink = h.createComponent(
                model, controlBoard, "wm_inverter_heatsink", "wm_inverter_heatsink",
                "IPM Finned Aluminum Heatsink", 2, 2, false,
                "Draws waste heat away from the 3-phase Intelligent Power Module (IPM) transistor bridge.",
                "Finned extruded aluminum radiates switching heat into surrounding air during heavy wash agitation and high-speed spin.",
                "6063-T5 anodized extruded aluminum",
                "Dust blanket blocking fins or dried thermal paste causing IPM thermal shutdown.",
                "Washer pauses mid-spin with inverter over-temperature error.",
                "Ensure rear/top ventilation clearances meet installation guidelines.",
                new double[]{0.0, 0.14, -0.10},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity capacitors = h.createComponent(
                model, controlBoard, "wm_filter_capacitors", "wm_filter_capacitors",
                "High-Voltage DC Bus Capacitors", 2, 3, false,
                "Smooths rectified mains AC into a steady ~310–340V DC bus for the 3-phase motor inverter.",
                "Stores electrical charge in rolled aluminum-foil dielectric cylinders to supply peak current bursts during drum acceleration.",
                "Aluminum electrolytic capacitors",
                "Electrolyte dry-out over 8-12 years or overvoltage surges.",
                "Bulging capacitor tops, flickering panel, or DC bus undervoltage fault.",
                "SAFETY: High-voltage capacitors retain dangerous charge for several minutes after unplugging—only trained technicians should probe live boards.",
                new double[]{-0.12, 0.12, 0.04},
                new double[]{0.0, 0.0, 0.0}
        );

        ComponentEntity uiDisplay = h.createComponent(
                model, controlBoard, "wm_ui_display_module", "wm_ui_display_module",
                "Front Rotary Dial & LED Display", 2, 4, false,
                "Lets users choose wash programs, temperature, and spin speed while showing remaining time and diagnostic codes.",
                "Communicates over a low-voltage serial ribbon cable with the main inverter PCB.",
                "Polycarbonate lens, rotary encoder switch, 7-segment LED matrix",
                "Wet hands pressing cracked membrane buttons or worn rotary encoder detents.",
                "Unresponsive buttons, skipping cycle selector dial, missing display segments.",
                "Operate touch/button controls with dry hands and wipe gently with a damp microfiber cloth.",
                new double[]{0.0, 0.0, 0.20},
                new double[]{0.0, 0.0, 0.0}
        );

        // ====================================================================
        // COMPONENT CONNECTIONS (Mechanical, Electrical, Fluid, Signal)
        // ====================================================================
        h.connect(shaft, spiderArm, "MECHANICAL_TORQUE",
                "Splined rotor drive shaft passes through the rear tub hub and bolts directly into the tri-arm drum spider.");
        h.connect(spiderArm, innerBasket, "MECHANICAL_MOUNT",
                "Three cast alloy arms bolt at 120° intervals around the stainless spin basket perimeter.");
        h.connect(bearings, shaft, "ROTATIONAL_SUPPORT",
                "Inner bearing races press-fit onto the hardened shaft journals to support radial and axial drum loads.");
        h.connect(motorHousing, bearings, "MECHANICAL_HOUSING",
                "Bearing outer races seat inside the precision-machined bore of the motor/tub housing.");
        h.connect(stator, rotor, "ELECTROMAGNETIC_AIRGAP",
                "Rotating magnetic flux from energized stator teeth pulls the permanent magnets inside the outer rotor cup.");
        h.connect(copperWindings, statorCore, "ELECTROMAGNETIC_FLUX",
                "Insulated copper coils wrap around laminated silicon-steel core teeth to concentrate magnetic poles.");
        h.connect(rotorHub, magnets, "MAGNETIC_BACKIRON",
                "Permanent magnet segments bond around the inner steel rim of the rotor cup.");
        h.connect(controlBoard, copperWindings, "ELECTRICAL_3PHASE_PWM",
                "Main inverter IPM delivers variable-frequency 3-phase power to the stator copper windings.");
        h.connect(hallSensor, controlBoard, "SIGNAL_FEEDBACK",
                "Hall-effect sensor sends real-time rotor pole position and RPM pulses back to the main PCB.");
        h.connect(controlBoard, pumpMotor, "ELECTRICAL_POWER",
                "Triac/relay output on the main PCB energizes the drain pump motor during drain and spin stages.");
        h.connect(outerTub, pumpVolute, "FLUID_DRAIN_PATH",
                "Corrugated rubber sump hose channels dirty wash water from the bottom of the outer tub into the pump lint trap.");
        h.connect(pumpMotor, pumpImpeller, "MAGNETIC_DRIVE",
                "Drain motor's magnetic field spins the wet polymer impeller inside the volute chamber.");
        h.connect(outerTub, doorBellow, "WATERTIGHT_SEAL",
                "Spring clamp secures the flexible rubber boot between the outer tub rim and front bulkhead.");
        h.connect(portholeGlass, doorBellow, "COMPRESSION_SEAL",
                "Curved tempered glass bowl presses against the rubber boot lip when the front door latches.");
        h.connect(dampers, cabinetFrame, "VIBRATION_ISOLATION",
                "Telescopic shock dampers anchor the oscillating wash tub to the steel cabinet base pan.");
        h.connect(uiDisplay, mainPcb, "LOW_VOLTAGE_BUS",
                "Front program dial and LED display exchange user commands and status codes with the main PCB.");
    }
}
