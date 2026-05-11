import React, { Component } from 'react';
import LandContract from "../artifacts/Land.json";
import getWeb3 from "../getWeb3";
import ipfs from '../ipfs';
import MapComponent from '../components/MapComponent';

import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  CardText,
  FormGroup,
  Form,
  Input,
  Row,
  Col,
} from "reactstrap";
import { Spinner, FormFile } from 'react-bootstrap';
import '../../node_modules/bootstrap/dist/css/bootstrap.min.css';


class AddLand extends Component {
  constructor(props) {
    super(props)

    this.state = {
      LandInstance: undefined,
      account: null,
      web3: null,
      area: '',
      city: '',
      stateLoc: '',
      price: '',
      lands: null,
      verficationStatus: false,
      verified: '',
      registered: '',
      buffer: null,
      ipfsHash: '',
      propertyPID: '',
      surveyNum: '',
      buffer2: null,
      document: '',
      latitude: '',
      longitude: '',
      selectedPosition: null,
    }
    this.captureFile = this.captureFile.bind(this);
    this.addimage = this.addimage.bind(this);
    this.captureDoc = this.captureDoc.bind(this);
    this.addDoc = this.addDoc.bind(this);
  }

  componentDidMount = async () => {
    //For refreshing page only once
    if (!window.location.hash) {
      window.location = window.location + '#loaded';
      window.location.reload();
    }

    try {
      //Get network provider and web3 instance
      const web3 = await getWeb3();

      const accounts = await web3.eth.getAccounts();

      const networkId = await web3.eth.net.getId();
      const deployedNetwork = LandContract.networks[networkId];
      const instance = new web3.eth.Contract(
        LandContract.abi,
        deployedNetwork && deployedNetwork.address,
      );

      this.setState({ LandInstance: instance, web3: web3, account: accounts[0] });
      const currentAddress = await web3.currentProvider.selectedAddress;
      console.log(currentAddress);
      this.setState({ LandInstance: instance, web3: web3, account: accounts[0] });
      var verified = await this.state.LandInstance.methods.isVerified(currentAddress).call();
      console.log(verified);
      this.setState({ verified: verified });
      var registered = await this.state.LandInstance.methods.isSeller(currentAddress).call();
      console.log(registered);
      this.setState({ registered: registered });


    } catch (error) {
      // Catch any errors for any of the above operations.
      alert(
        `Failed to load web3, accounts, or contract. Check console for details.`,
      );
      console.error(error);
    }
  };

  addimage = async () => {
    // alert('In add image')
    await ipfs.files.add(this.state.buffer, (error, result) => {
      if (error) {
        alert(error)
        return
      }

      alert(result[0].hash)
      this.setState({ ipfsHash: result[0].hash });
      console.log('ipfsHash:', this.state.ipfsHash);
    })
  }
  addDoc = async () => {
    // alert('In add image')
    await ipfs.files.add(this.state.buffer2, (error, result) => {
      if (error) {
        alert(error)
        return
      }

      alert(result[0].hash)
      this.setState({ document: result[0].hash });
      console.log('document:', this.state.document);
    })
  }

  //QmYdztkcPJLmGmwLmM4nyBfVatoBMRDuUjmgBupjmTodAP
  addLand = async () => {
    this.addimage();
    this.addDoc();
    // alert('After add image')
    await new Promise(resolve => setTimeout(resolve, 15000));
    if (this.state.area === '' || this.state.city === '' || this.state.stateLoc === '' || this.state.price === '' || this.state.propertyPID === '' || this.state.surveyNum === '') {
      alert("All the fields are compulsory!");
      return;
    } else if ((!Number(this.state.area)) || (!Number(this.state.price))) {
      alert("Land area and Price of Land must be a number!");
      return;
    } else if (!Number(this.state.propertyPID) || isNaN(this.state.propertyPID)) {
      alert("Property PID must be a valid number (no letters or special characters)!");
      return;
    } else if (!Number(this.state.surveyNum) || isNaN(this.state.surveyNum)) {
      alert("Physical Survey Number must be a valid number (no letters or special characters)!");
      return;
    }

    // Use default coordinates if not provided
    const latitude = this.state.latitude || "0";
    const longitude = this.state.longitude || "0";

    try {
      console.log("Adding land with coordinates:", latitude, longitude);
      await this.state.LandInstance.methods.addLand(
        this.state.area,
        this.state.city,
        this.state.stateLoc,
        this.state.price,
        this.state.propertyPID,
        this.state.surveyNum,
        this.state.ipfsHash,
        this.state.document,
        latitude,
        longitude)
        .send({
          from: this.state.account,
          gas: 2100000
        });

      alert("Land added successfully!");
      this.props.history.push("/Seller/SellerDashboard");
      //Reload
      window.location.reload(false);
    } catch (error) {
      console.error("Error adding land:", error);
      alert("Failed to add land: " + (error.message || "Unknown error"));
    }
  }
  // _city,string  _state, uint landPrice, uint _propertyPID,uint _surveyNum,string memory _ipfsHash

  updateArea = event => (
    this.setState({ area: event.target.value })
  )
  updateCity = event => (
    this.setState({ city: event.target.value })
  )
  updateState = event => (
    this.setState({ stateLoc: event.target.value })
  )
  updatePrice = event => (
    this.setState({ price: event.target.value })
  )
  updatePID = event => (
    this.setState({ propertyPID: event.target.value })
  )
  updateSurveyNum = event => (
    this.setState({ surveyNum: event.target.value })
  )
  captureFile(event) {
    event.preventDefault()
    const file = event.target.files[0]
    const reader = new window.FileReader()
    reader.readAsArrayBuffer(file)
    reader.onloadend = () => {
      this.setState({ buffer: Buffer(reader.result) })
      console.log('buffer', this.state.buffer)
    }
    console.log('capture file...')
  }
  captureDoc(event) {
    event.preventDefault()
    const file2 = event.target.files[0]
    const reader2 = new window.FileReader()
    reader2.readAsArrayBuffer(file2)
    reader2.onloadend = () => {
      this.setState({ buffer2: Buffer(reader2.result) })
      console.log('buffer2', this.state.buffer2)
    }
    console.log('capture doc...')
  }

  updateLatitude = event => {
    const lat = event.target.value;
    this.setState({ latitude: lat });
    if (lat && this.state.longitude) {
      this.setState({ selectedPosition: { lat: parseFloat(lat), lng: parseFloat(this.state.longitude) } });
    }
  }

  updateLongitude = event => {
    const lng = event.target.value;
    this.setState({ longitude: lng });
    if (this.state.latitude && lng) {
      this.setState({ selectedPosition: { lat: parseFloat(this.state.latitude), lng: parseFloat(lng) } });
    }
  }

  handleMapLocationSelect = (latlng) => {
    this.setState({
      latitude: latlng.lat.toFixed(6),
      longitude: latlng.lng.toFixed(6),
      selectedPosition: latlng
    });
  }

  render() {
    if (!this.state.web3) {
      return (
        <div>
          <div>
            <h1>
              <Spinner animation="border" variant="primary" />
            </h1>
          </div>

        </div>
      );
    }

    if (!this.state.registered || !this.state.verified) {
      return (
        <div className="content">
          <div>
            <Row>
              <Col xs="6">
                <Card className="card-chart">
                  <CardBody>
                    <h1>
                      You are not verified to view this page
                    </h1>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </div>

        </div>
      );
    }

    return (
      <div className="content">
        <Row>
          <Col md="8">
            <Card>
              <CardHeader>
                <h5 className="title">Add Land</h5>
              </CardHeader>
              <CardBody>
                <Form>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Area (in sqm.)</label>
                        <Input
                          placeholder="Area"
                          type="text"
                          value={this.state.area}
                          onChange={this.updateArea}
                        />
                      </FormGroup>
                    </Col>

                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>City</label>
                        <Input
                          placeholder="City"
                          type="text"
                          value={this.state.city}
                          onChange={this.updateCity}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Country</label>
                        <Input
                          placeholder="Country"
                          type="text"
                          value={this.state.stateLoc}
                          onChange={this.updateState}
                        />
                      </FormGroup>
                    </Col>

                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Price in ETH</label>
                        <Input
                          placeholder="Price in ETH"
                          type="text"
                          value={this.state.price}
                          onChange={this.updatePrice}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Property PID Number</label>
                        <Input
                          placeholder="Property PID"
                          type="text"
                          value={this.state.propertyPID}
                          onChange={this.updatePID}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Physical Survey Number</label>
                        <Input
                          placeholder="Survey Num"
                          type="text"
                          value={this.state.surveyNum}
                          onChange={this.updateSurveyNum}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Insert Land Image</label>
                        <FormFile
                          id="File1"
                          onChange={this.captureFile}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Insert ID card document</label>
                        <FormFile
                          id="File2"
                          onChange={this.captureDoc}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col md="12">
                      <FormGroup>
                        <label>Land Location</label>
                        <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '10px' }}>
                          Click on the map to select land location or enter coordinates manually
                        </p>
                        <MapComponent
                          center={[0.0236, 37.9062]}
                          zoom={7}
                          height="350px"
                          interactive={true}
                          selectedPosition={this.state.selectedPosition}
                          setSelectedPosition={(latlng) => this.setState({ selectedPosition: latlng })}
                          onLocationSelect={this.handleMapLocationSelect}
                          draggableMarker={true}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  <Row>
                    <Col md="6">
                      <FormGroup>
                        <label>Latitude</label>
                        <Input
                          placeholder="Latitude (e.g., -1.286389)"
                          type="text"
                          value={this.state.latitude}
                          onChange={this.updateLatitude}
                        />
                      </FormGroup>
                    </Col>
                    <Col md="6">
                      <FormGroup>
                        <label>Longitude</label>
                        <Input
                          placeholder="Longitude (e.g., 36.817223)"
                          type="text"
                          value={this.state.longitude}
                          onChange={this.updateLongitude}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Form>
              </CardBody>
              <CardFooter>
                <Button className="btn-fill" color="primary" onClick={this.addLand}>
                  Add Land
                </Button>
              </CardFooter>
            </Card>
          </Col>
        </Row>
      </div>
    );

  }
}

export default AddLand;
